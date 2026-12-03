# Rebuilds photos.js from whatever images are in the images/ folder.
# Captions you already wrote in photos.js are kept; new photos get an empty caption.
# Run from this folder:  powershell -ExecutionPolicy Bypass -File update-photos.ps1
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$photosJs = Join-Path $root 'photos.js'

# Remember existing captions: { src: "images/x.jpg", caption: "..." }
$captions = @{}
if (Test-Path $photosJs) {
  $pattern = 'src:\s*"([^"]+)"\s*,\s*caption:\s*"((?:[^"\\]|\\.)*)"'
  foreach ($m in [regex]::Matches((Get-Content $photosJs -Raw -Encoding utf8), $pattern)) {
    $captions[$m.Groups[1].Value] = $m.Groups[2].Value
  }
}

$exts = '.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'
$files = Get-ChildItem (Join-Path $root 'images') -File |
  Where-Object { $exts -contains $_.Extension.ToLower() } |
  Sort-Object Name
$lines = $files | ForEach-Object {
  $src = 'images/' + ($_.Name -replace '"', '\"')
  $cap = if ($captions.ContainsKey($src)) { $captions[$src] } else { '' }
  '  { src: "' + $src + '", caption: "' + $cap + '" },'
}
$content = @(
  '// Photos in the images/ folder, in the order they appear, each with its little note.'
  '// Edit any caption freely. To add new photos, drop them in images/ and run:'
  '//   powershell -ExecutionPolicy Bypass -File update-photos.ps1'
  '// (it keeps the captions you already wrote and adds new photos with an empty one).'
  'window.PHOTOS = ['
) + $lines + '];'
[System.IO.File]::WriteAllLines($photosJs, [string[]]$content, (New-Object System.Text.UTF8Encoding $false))
"photos.js now lists $($files.Count) photo(s)."
