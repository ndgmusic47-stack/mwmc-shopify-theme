param([Parameter(Mandatory=$true)][string]$Source)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$assetDir = Join-Path $PSScriptRoot '../assets'
$sourceImage = [System.Drawing.Image]::FromFile((Resolve-Path -LiteralPath $Source))
try {
  if ($sourceImage.Width -ne $sourceImage.Height) { throw 'Favicon source must be square.' }
  foreach ($size in @(16,32,48,96,180,192,512)) {
    $name = if ($size -eq 192) {'sos-favicon.png'} else {"sos-favicon-$size.png"}
    $bitmap = [System.Drawing.Bitmap]::new($size,$size,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $attributes = [System.Drawing.Imaging.ImageAttributes]::new()
      $attributes.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
      $graphics.DrawImage($sourceImage,[System.Drawing.Rectangle]::new(0,0,$size,$size),0,0,$sourceImage.Width,$sourceImage.Height,[System.Drawing.GraphicsUnit]::Pixel,$attributes)
      $bitmap.Save((Join-Path $assetDir $name),[System.Drawing.Imaging.ImageFormat]::Png)
      $attributes.Dispose()
    } finally { $graphics.Dispose(); $bitmap.Dispose() }
  }
  $frames = @(16,32,48) | ForEach-Object { [IO.File]::ReadAllBytes((Join-Path $assetDir "sos-favicon-$_.png")) }
  $stream = [IO.File]::Create((Join-Path $assetDir 'sos-favicon.ico'))
  $writer = [IO.BinaryWriter]::new($stream)
  try {
    $writer.Write([UInt16]0); $writer.Write([UInt16]1); $writer.Write([UInt16]3)
    $offset = 54
    for ($i=0;$i -lt 3;$i++) {
      $size = @(16,32,48)[$i]
      $writer.Write([byte]$size); $writer.Write([byte]$size); $writer.Write([byte]0); $writer.Write([byte]0)
      $writer.Write([UInt16]1); $writer.Write([UInt16]32)
      $writer.Write([UInt32]$frames[$i].Length); $writer.Write([UInt32]$offset)
      $offset += $frames[$i].Length
    }
    foreach ($frame in $frames) { $writer.Write([byte[]]$frame) }
  } finally { $writer.Dispose(); $stream.Dispose() }
} finally { $sourceImage.Dispose() }
