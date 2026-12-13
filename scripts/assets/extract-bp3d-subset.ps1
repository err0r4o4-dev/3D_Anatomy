<#
.SYNOPSIS
  Extracts the BodyParts3D OBJ element files under one FMA root concept (IS-A or Part-of tree).
.DESCRIPTION
  Walks <tree>_inclusion_relation_list.txt from -RootConcept, maps concepts to FJ files via
  <tree>_element_parts.txt, and extracts the matching OBJ files from the archive.
  Never overwrites: fails if -OutDir already exists.
.EXAMPLE
  pwsh scripts/assets/extract-bp3d-subset.ps1 -RootConcept FMA5022 -OutDir evaluation/bp3d-muscle-glb-2026-12-14/obj
#>
param(
  [string]$RootConcept = 'FMA5022',
  [ValidateSet('isa', 'partof')][string]$Tree = 'isa',
  [Parameter(Mandatory)][string]$OutDir,
  [string]$MetadataDir = (Join-Path $PSScriptRoot '..\..\evaluation\bodyparts3d-4.0-partof'),
  [string]$Archive
)
$ErrorActionPreference = 'Stop'
if (-not $Archive) {
  $Archive = Join-Path $PSScriptRoot "..\..\evaluation\bodyparts3d-4.0-$Tree\$($Tree)_BP3D_4.0_obj_99.zip"
}
if (Test-Path -LiteralPath $OutDir) { throw "Refusing to overwrite existing output: $OutDir" }
if (-not (Test-Path -LiteralPath $Archive)) { throw "Missing archive: $Archive" }

$relations = Import-Csv (Join-Path $MetadataDir "$($Tree)_inclusion_relation_list.txt") -Delimiter "`t"
$children = @{}
foreach ($r in $relations) {
  if (-not $children.ContainsKey($r.'parent id')) { $children[$r.'parent id'] = [System.Collections.Generic.List[string]]::new() }
  $children[$r.'parent id'].Add($r.'child id')
}
$concepts = [System.Collections.Generic.HashSet[string]]::new()
$queue = [System.Collections.Generic.Queue[string]]::new()
$queue.Enqueue($RootConcept)
while ($queue.Count) {
  $c = $queue.Dequeue()
  if ($concepts.Add($c) -and $children.ContainsKey($c)) { foreach ($k in $children[$c]) { $queue.Enqueue($k) } }
}

$elements = Import-Csv (Join-Path $MetadataDir "$($Tree)_element_parts.txt") -Delimiter "`t" |
  Where-Object { $concepts.Contains($_.'concept id') }
$fileIds = @($elements.'element file id' | Sort-Object -Unique)
if ($fileIds.Count -eq 0) { throw "No element files found under $RootConcept" }

Add-Type -AssemblyName System.IO.Compression.FileSystem
New-Item -ItemType Directory -Path $OutDir | Out-Null
$wanted = [System.Collections.Generic.HashSet[string]]::new([string[]]$fileIds)
$zip = [IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $Archive))
$extracted = 0
try {
  foreach ($e in $zip.Entries) {
    if ($e.Name -like '*.obj' -and $wanted.Contains([IO.Path]::GetFileNameWithoutExtension($e.Name))) {
      [IO.Compression.ZipFileExtensions]::ExtractToFile($e, (Join-Path $OutDir $e.Name))
      $extracted++
    }
  }
} finally { $zip.Dispose() }
if ($extracted -ne $fileIds.Count) { throw "Expected $($fileIds.Count) files, extracted $extracted" }

# Concept <-> file mapping for the selected subtree (many-to-many), kept next to the OBJ files.
$elements | Sort-Object 'element file id', 'concept id' |
  Export-Csv (Join-Path $OutDir 'element-mapping.tsv') -Delimiter "`t" -NoTypeInformation -UseQuotes Never

[ordered]@{
  Tree            = $Tree
  RootConcept     = $RootConcept
  ConceptCount    = $concepts.Count
  FileCount       = $extracted
  Archive         = (Split-Path $Archive -Leaf)
  ArchiveSHA256   = (Get-FileHash -LiteralPath $Archive -Algorithm SHA256).Hash
} | ConvertTo-Json | Set-Content (Join-Path $OutDir 'extract-summary.json') -Encoding utf8
Write-Output "Extracted $extracted OBJ files for $($concepts.Count) concepts under $RootConcept"
