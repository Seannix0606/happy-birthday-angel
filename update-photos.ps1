# Rebuilds photos.js from whatever images are in the images/ folder.
# Run from this folder:  powershell -ExecutionPolicy Bypass -File update-photos.ps1
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$exts = '.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'
$files = Get-ChildItem (Join-Path $root 'images') -File |
  Where-Object { $exts -contains $_.Extension.ToLower() } |
  Sort-Object Name
$lines = $files | ForEach-Object { '  "images/' + ($_.Name -replace '"', '\"') + '",' }
$content = @(
  '// List of photos in the images/ folder, in the order they appear.'
  '// Regenerate automatically with:  powershell -ExecutionPolicy Bypass -File update-photos.ps1'
  'window.PHOTOS = ['
) + $lines + '];'
Set-Content -Path (Join-Path $root 'photos.js') -Value $content -Encoding utf8
"photos.js now lists $($files.Count) photo(s)."
