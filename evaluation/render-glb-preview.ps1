param(
  [string]$InputFile = 'C:\Users\title\Downloads\skeletal_muscle_cell_anatomy.glb',
  [string]$OutputDirectory = (Join-Path $PSScriptRoot 'glb-check-preview')
)
$ErrorActionPreference = 'Stop'
if(Test-Path -LiteralPath $OutputDirectory){throw 'Refusing to overwrite existing output.'}
if(!(Test-Path -LiteralPath $InputFile)){throw "Missing GLB: $InputFile"}
Add-Type -AssemblyName System.Drawing

function Read-UInt32([byte[]]$Bytes,[int]$Offset){[BitConverter]::ToUInt32($Bytes,$Offset)}
function Read-Float([byte[]]$Bytes,[int]$Offset){[BitConverter]::ToSingle($Bytes,$Offset)}
function Identity-Matrix { @(1.0,0,0,0, 0,1.0,0,0, 0,0,1.0,0, 0,0,0,1.0) }
function Multiply-Matrix([double[]]$A,[double[]]$B){
  $C=New-Object double[] 16
  for($col=0;$col -lt 4;$col++){for($row=0;$row -lt 4;$row++){$sum=0.0;for($k=0;$k -lt 4;$k++){$sum += $A[$k*4+$row]*$B[$col*4+$k]}$C[$col*4+$row]=$sum}}
  return $C
}
function Transform-Point([double[]]$M,[double[]]$P){
  $x=[double]$P[0];$y=[double]$P[1];$z=[double]$P[2]
  return @([double]($M[0]*$x+$M[4]*$y+$M[8]*$z+$M[12]),[double]($M[1]*$x+$M[5]*$y+$M[9]*$z+$M[13]),[double]($M[2]*$x+$M[6]*$y+$M[10]*$z+$M[14]))
}
function Node-Matrix($Node){
  if($Node.matrix){return @($Node.matrix|ForEach-Object {[double]$_})}
  $M=Identity-Matrix
  $t=if($Node.translation){@($Node.translation|ForEach-Object {[double]$_})}else{@(0,0,0)}
  $s=if($Node.scale){@($Node.scale|ForEach-Object {[double]$_})}else{@(1,1,1)}
  $M[0]=$s[0];$M[5]=$s[1];$M[10]=$s[2];$M[12]=$t[0];$M[13]=$t[1];$M[14]=$t[2]
  return $M
}

$bytes=[IO.File]::ReadAllBytes($InputFile)
if([Text.Encoding]::ASCII.GetString($bytes,0,4) -ne 'glTF'){throw 'Invalid GLB magic'}
if((Read-UInt32 $bytes 4) -ne 2){throw 'Unsupported GLB version'}
$declared=Read-UInt32 $bytes 8
$offset=12;$jsonText=$null;$bin=$null
while($offset -lt $bytes.Length){$length=Read-UInt32 $bytes $offset;$type=[Text.Encoding]::ASCII.GetString($bytes,$offset+4,4);$payload=$bytes[($offset+8)..($offset+7+$length)];if($type -eq 'JSON'){$jsonText=[Text.Encoding]::UTF8.GetString($payload).TrimEnd([char]0x20,[char]0)}elseif($type -eq "BIN`0"){$bin=$payload};$offset += 8+$length}
if($declared -ne $bytes.Length -or $null -eq $jsonText -or $null -eq $bin){throw 'Incomplete GLB chunks'}
$g=$jsonText|ConvertFrom-Json
$scene=$g.scenes[$g.scene]
$script:worldMeshes=@()
function Walk-Node($NodeIndex,[double[]]$Parent){
  $node=$g.nodes[$NodeIndex];$world=Multiply-Matrix $Parent (Node-Matrix $node)
  if($null -ne $node.mesh){$script:worldMeshes += [pscustomobject]@{Node=$node.name;Mesh=[int]$node.mesh;World=$world}}
  if($node.children){foreach($child in $node.children){Walk-Node ([int]$child) $world}}
}
foreach($root in $scene.nodes){Walk-Node ([int]$root) (Identity-Matrix)}

$meshData=@()
foreach($wm in $worldMeshes){
  $mesh=$g.meshes[$wm.Mesh];$prim=$mesh.primitives[0];$pos=$g.accessors[$prim.attributes.POSITION];$posView=$g.bufferViews[$pos.bufferView];$posBase=[int]$posView.byteOffset+[int]$pos.byteOffset; $stride=if($posView.byteStride){[int]$posView.byteStride}else{12}
  $vertices=New-Object 'System.Collections.Generic.List[object]'
  for($i=0;$i -lt $pos.count;$i++){$o=$posBase+$i*$stride;$px=Read-Float $bin $o;$py=Read-Float $bin ($o+4);$pz=Read-Float $bin ($o+8);$vertices.Add((Transform-Point $wm.World @($px,$py,$pz)))}
  $idx=$g.accessors[$prim.indices];$idxView=$g.bufferViews[$idx.bufferView];$idxBase=[int]$idxView.byteOffset+[int]$idx.byteOffset;$indexBytes=if($idx.componentType -eq 5125){4}elseif($idx.componentType -eq 5123){2}else{1};$indices=New-Object 'System.Collections.Generic.List[int]';for($i=0;$i -lt $idx.count;$i++){if($indexBytes -eq 4){$v=[int](Read-UInt32 $bin ($idxBase+$i*4))}elseif($indexBytes -eq 2){$v=[int][BitConverter]::ToUInt16($bin,($idxBase+$i*2))}else{$v=[int]$bin[$idxBase+$i]};$indices.Add($v)}
  $meshData += [pscustomobject]@{Label=$wm.Node;Vertices=$vertices;Indices=$indices;Triangles=[int]($idx.count/3);Material=$g.materials[$prim.material].name}
}

New-Item -ItemType Directory -Path $OutputDirectory|Out-Null
$summary=[ordered]@{InputFile=$InputFile;Bytes=$bytes.Length;DeclaredLength=$declared;MeshInstances=$meshData.Count;Vertices=($meshData.Vertices|ForEach-Object Count|Measure-Object -Sum).Sum;Triangles=($meshData.Triangles|Measure-Object -Sum).Sum;License=$g.asset.extras.license;SHA256=(Get-FileHash -LiteralPath $InputFile -Algorithm SHA256).Hash;MeshLabels=@($meshData|ForEach-Object {$_.Label});Limitations=@('Wireframe preview only','No clinical or independent anatomy validation','Scene scale is not physically calibrated')};$summary|ConvertTo-Json -Depth 5|Set-Content -LiteralPath (Join-Path $OutputDirectory 'summary.json') -Encoding ascii

$all=@($meshData|ForEach-Object {$_.Vertices});$minX=($all|ForEach-Object {$_[0]}|Measure-Object -Minimum).Minimum;$maxX=($all|ForEach-Object {$_[0]}|Measure-Object -Maximum).Maximum;$minZ=($all|ForEach-Object {$_[2]}|Measure-Object -Minimum).Minimum;$maxZ=($all|ForEach-Object {$_[2]}|Measure-Object -Maximum).Maximum
$w=1400;$h=900;$bmp=[Drawing.Bitmap]::new($w,$h);$gr=[Drawing.Graphics]::FromImage($bmp);$font=[Drawing.Font]::new('Consolas',12);$gr.Clear([Drawing.Color]::White)
try {
  $colors=@([Drawing.Color]::FromArgb(35,91,137),[Drawing.Color]::FromArgb(175,55,70),[Drawing.Color]::FromArgb(45,125,85),[Drawing.Color]::FromArgb(150,92,35),[Drawing.Color]::FromArgb(100,65,145))
  $pad=80
  $scale=[Math]::Min(($w-2*$pad)/[Math]::Max(0.001,$maxX-$minX),($h-2*$pad)/[Math]::Max(0.001,$maxZ-$minZ))
  $cx=($minX+$maxX)/2
  $cz=($minZ+$maxZ)/2
  for($m=0;$m -lt $meshData.Count;$m++) {
    $mesh=$meshData[$m]
    $pen=[Drawing.Pen]::new($colors[$m%$colors.Count],1.0)
    try {
      $triangleStep=8
      for($i=0;$i+2 -lt $mesh.Indices.Count;$i+=3*$triangleStep) {
        $ids=@($mesh.Indices[$i],$mesh.Indices[$i+1],$mesh.Indices[$i+2])
        for($e=0;$e -lt 3;$e++) {
          $a=$mesh.Vertices[$ids[$e]]
          $b=$mesh.Vertices[$ids[($e+1)%3]]
          $x1=$pad+($a[0]-$cx)*$scale
          $y1=$h/2-($a[2]-$cz)*$scale
          $x2=$pad+($b[0]-$cx)*$scale
          $y2=$h/2-($b[2]-$cz)*$scale
          $gr.DrawLine($pen,[single]$x1,[single]$y1,[single]$x2,[single]$y2)
        }
      }
    } finally {$pen.Dispose()}
  }
  $gr.DrawString('Skeletal Muscle Cell Anatomy | world X/Z wireframe',$font,[Drawing.Brushes]::Black,12,12)
  $gr.DrawString('Geometry preview only; no clinical validation; colors identify mesh instances',$font,[Drawing.Brushes]::DimGray,12,36)
  $bmp.Save((Join-Path $OutputDirectory 'preview-xz.png'),[Drawing.Imaging.ImageFormat]::Png)
} finally {$font.Dispose();$gr.Dispose();$bmp.Dispose()}
Write-Output "Preview written: $OutputDirectory"
