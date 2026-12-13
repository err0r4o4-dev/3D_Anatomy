param([string]$OutputDirectory = (Join-Path $PSScriptRoot 'geometry-check'))
$ErrorActionPreference='Stop'
if(Test-Path -LiteralPath $OutputDirectory){throw 'Refusing to overwrite existing output.'}
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @"
using System;
using System.IO;
using System.IO.Compression;
using System.Globalization;
using System.Collections.Generic;
public class GeometryRecord {
 public string Id, Name, BoundsHeader;
 public int Vertices, Faces, InvalidFaces, NonFinite;
 public double[] Min={double.PositiveInfinity,double.PositiveInfinity,double.PositiveInfinity};
 public double[] Max={double.NegativeInfinity,double.NegativeInfinity,double.NegativeInfinity};
 public List<double[]> Points=new List<double[]>();
 public List<int[]> Polygons=new List<int[]>();
}
public static class GeometryScan {
 public static GeometryRecord Read(TextReader reader,string id,bool detailed){
  var result=new GeometryRecord{Id=id}; var points=new List<double[]>(); var faces=new List<int[]>(); string line;
  while((line=reader.ReadLine())!=null){
   if(line.StartsWith("# English name :"))result.Name=line.Substring(16).Trim();
   if(line.StartsWith("# Bounds(mm):"))result.BoundsHeader=line;
   if(line.StartsWith("v ")){
    var fields=line.Split((char[])null,StringSplitOptions.RemoveEmptyEntries);
    if(fields.Length<4)throw new InvalidDataException("Malformed vertex: "+id);
    var point=new double[3]; bool finite=true;
    for(int axis=0;axis<3;axis++){point[axis]=double.Parse(fields[axis+1],CultureInfo.InvariantCulture);if(double.IsNaN(point[axis])||double.IsInfinity(point[axis]))finite=false;}
    if(!finite)result.NonFinite++;
    else for(int axis=0;axis<3;axis++){result.Min[axis]=Math.Min(result.Min[axis],point[axis]);result.Max[axis]=Math.Max(result.Max[axis],point[axis]);}
    points.Add(point);
   }
   if(line.StartsWith("f ")){
    var fields=line.Split((char[])null,StringSplitOptions.RemoveEmptyEntries);var indices=new int[fields.Length-1];
    for(int index=1;index<fields.Length;index++){int raw=int.Parse(fields[index].Split('/')[0],CultureInfo.InvariantCulture);indices[index-1]=raw>0?raw-1:raw<0?points.Count+raw:-1;}
    faces.Add(indices);
   }
  }
  result.Vertices=points.Count;result.Faces=faces.Count;
  foreach(var face in faces){bool invalid=face.Length<3;foreach(int index in face)if(index<0||index>=points.Count)invalid=true;if(invalid)result.InvalidFaces++;}
  if(detailed)result.Polygons=faces;
  int step=detailed?1:Math.Max(1,(points.Count+59)/60);
  for(int index=0;index<points.Count;index+=step)result.Points.Add(points[index]);
  return result;
 }
 public static GeometryRecord[] Scan(string path){
  var results=new List<GeometryRecord>();var selected=new HashSet<string>{"FJ3365","FJ3259","FJ1468","FJ1512","FJ3138","FJ3142"};
  using(var archive=ZipFile.OpenRead(path))foreach(var entry in archive.Entries){if(!entry.FullName.EndsWith(".obj"))continue;string id=Path.GetFileNameWithoutExtension(entry.FullName);using(var reader=new StreamReader(entry.Open()))results.Add(Read(reader,id,selected.Contains(id)));}
  return results.ToArray();
 }
 public static void SelfTest(){
  var valid=Read(new StringReader("v 0 0 0\nv 1 0 0\nv 0 1 0\nf -3 -2 -1\n"),"valid",true);
  if(valid.Vertices!=3||valid.Faces!=1||valid.InvalidFaces!=0)throw new Exception("Valid fixture failed");
  if(Read(new StringReader("v 0 0 0\nf 0 1 9\n"),"invalid",true).InvalidFaces!=1)throw new Exception("Invalid-index fixture failed");
  if(Read(new StringReader("v NaN 0 0\n"),"nonfinite",true).NonFinite!=1)throw new Exception("Non-finite fixture failed");
 }
}
"@
[GeometryScan]::SelfTest()
Write-Output 'Parser self-check: PASS (valid negative indices, invalid indices, non-finite vertex)'
$meshes=[GeometryScan]::Scan((Join-Path $PSScriptRoot 'bodyparts3d-4.0-isa\isa_BP3D_4.0_obj_99.zip'))
$invalid=@($meshes|Where-Object {$_.InvalidFaces -gt 0 -or $_.NonFinite -gt 0 -or $_.Vertices -eq 0})
if($invalid.Count){throw "Invalid meshes: $($invalid.Id -join ',')"}
New-Item -ItemType Directory -Path $OutputDirectory|Out-Null
$meshes|Select-Object Id,Name,BoundsHeader,Vertices,Faces,InvalidFaces,NonFinite,Min,Max|ConvertTo-Json -Depth 5|Set-Content -LiteralPath (Join-Path $OutputDirectory 'mesh-metrics.json') -Encoding utf8
function Write-Projection {
 param($Groups,[string]$Name,[int]$Columns,[int]$Rows)
 $bitmap=[Drawing.Bitmap]::new(480*$Columns,620*$Rows);$graphics=[Drawing.Graphics]::FromImage($bitmap)
 $font=[Drawing.Font]::new('Consolas',10);$brush=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(30,78,110));$pen=[Drawing.Pen]::new([Drawing.Color]::FromArgb(110,80,115,140),[single]0.5)
 try{
  $graphics.Clear([Drawing.Color]::White)
  for($groupIndex=0;$groupIndex -lt $Groups.Count;$groupIndex++){
   $group=$Groups[$groupIndex];$axisX=$group.AxisX;$axisY=$group.AxisY
   $minX=[double]::PositiveInfinity;$minY=$minX;$maxX=[double]::NegativeInfinity;$maxY=$maxX
   foreach($point in $group.Points){$minX=[Math]::Min($minX,$point[$axisX]);$maxX=[Math]::Max($maxX,$point[$axisX]);$minY=[Math]::Min($minY,$point[$axisY]);$maxY=[Math]::Max($maxY,$point[$axisY])}
   $scale=[Math]::Min(420/[Math]::Max(0.001,$maxX-$minX),510/[Math]::Max(0.001,$maxY-$minY))
   $offsetX=($groupIndex%$Columns)*480;$offsetY=[Math]::Floor($groupIndex/$Columns)*620
   $graphics.DrawString($group.Label,$font,[Drawing.Brushes]::Black,[single]($offsetX+12),[single]($offsetY+15))
   $graphics.DrawString('Auto-fit projection; NOT clinical validation',$font,[Drawing.Brushes]::DimGray,[single]($offsetX+12),[single]($offsetY+40))
   if($group.Mesh){foreach($polygon in $group.Mesh.Polygons){for($edgeIndex=0;$edgeIndex -lt $polygon.Length;$edgeIndex++){
    $start=$group.Points[$polygon[$edgeIndex]];$end=$group.Points[$polygon[($edgeIndex+1)%$polygon.Length]]
    $startX=$offsetX+240+($start[$axisX]-($maxX+$minX)/2)*$scale;$startY=$offsetY+335-($start[$axisY]-($maxY+$minY)/2)*$scale
    $endX=$offsetX+240+($end[$axisX]-($maxX+$minX)/2)*$scale;$endY=$offsetY+335-($end[$axisY]-($maxY+$minY)/2)*$scale
    $graphics.DrawLine($pen,[single]$startX,[single]$startY,[single]$endX,[single]$endY)
   }}}
   foreach($point in $group.Points){$screenX=$offsetX+240+($point[$axisX]-($maxX+$minX)/2)*$scale;$screenY=$offsetY+335-($point[$axisY]-($maxY+$minY)/2)*$scale;$graphics.FillRectangle($brush,[single]$screenX,[single]$screenY,[single]1.6,[single]1.6)}
  }
  $bitmap.Save((Join-Path $OutputDirectory $Name),[Drawing.Imaging.ImageFormat]::Png)
 }finally{$pen.Dispose();$brush.Dispose();$font.Dispose();$graphics.Dispose();$bitmap.Dispose()}
}
$points=[Collections.Generic.List[double[]]]::new()
foreach($mesh in $meshes){foreach($point in $mesh.Points){$points.Add($point)}}
$overview=@(@{Label='IS-A X/Z';AxisX=0;AxisY=2;Points=$points},@{Label='IS-A Y/Z';AxisX=1;AxisY=2;Points=$points},@{Label='IS-A X/Y';AxisX=0;AxisY=1;Points=$points})
Write-Projection $overview 'overview.png' 3 1
$samples=@('FJ3365','FJ3259','FJ1468','FJ1512','FJ3138','FJ3142')
$groups=@(foreach($id in $samples){$mesh=$meshes|Where-Object {$_.Id -eq $id};if(-not $mesh){throw "Missing mesh: $id"};@{Label="$id $($mesh.Name) X/Z";AxisX=0;AxisY=2;Points=$mesh.Points;Mesh=$mesh}})
Write-Projection $groups 'samples.png' 3 2
Write-Output "Checked=$($meshes.Count); invalid=$($invalid.Count); mm headers=$(@($meshes|Where-Object BoundsHeader).Count)"
$meshes|Where-Object {$_.Id -in $samples}|Select-Object Id,Name,Vertices,Faces,Min,Max|Format-List
Write-Output "Artifacts: $OutputDirectory"
