param([string]$Path, [string]$Out)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.SoftwareBitmap, Windows.Foundation, ContentType=WindowsRuntime]
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  $netTask.Result
}
function Write-Result($obj) {
  $json = $obj | ConvertTo-Json -Compress
  [IO.File]::WriteAllText($Out, $json, (New-Object System.Text.UTF8Encoding($false)))
}
try {
  $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($Path)) ([Windows.Storage.StorageFile])
  $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  $engine = $null
  try {
    $profileLangs = [Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages
    if ($profileLangs.Count -gt 0) { $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($profileLangs[0]) }
  } catch { $engine = $null }
  if ($null -eq $engine) { $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages() }
  if ($null -eq $engine) { throw 'no-ocr-engine' }
  $result = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
  $lines = @()
  foreach ($line in $result.Lines) {
    $s = ''
    foreach ($w in $line.Words) {
      $t = $w.Text
      if ($s.Length -eq 0) { $s = $t; continue }
      $a = $s[$s.Length - 1]; $b = $t[0]
      $cjkA = ([int]$a -ge 0x2E80); $cjkB = ([int]$b -ge 0x2E80)
      if ($cjkA -or $cjkB) { $s += $t } else { $s += ' ' + $t }
    }
    if ($s.Trim()) { $lines += $s }
  }
  Write-Result @{ ok = $true; text = ($lines -join "`n"); lang = $engine.RecognizerLanguage.LanguageTag; lines = $lines.Count }
} catch {
  Write-Result @{ ok = $false; error = $_.Exception.Message }
}