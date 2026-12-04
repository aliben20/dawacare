$ErrorActionPreference = "Continue"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$targets = @(
  @{ file = "public\images\categories\soins-visage.jpg";      terms = @("cosmetics cream", "face care cream", "skincare products") },
  @{ file = "public\images\products\serum-physiologique.jpg"; terms = @("saline infusion bottle", "sodium chloride infusion", "medical vial bottle") },
  @{ file = "public\images\products\creme-hydratante.jpg";    terms = @("lotion bottle", "cream tube cosmetics", "petroleum jelly") },
  @{ file = "public\images\products\protection-solaire.jpg";  terms = @("sunscreen", "sun cream", "sun protection cream") },
  @{ file = "public\images\products\thermometre.jpg";         terms = @("thermometer medical", "thermometer") },
  @{ file = "public\images\products\tensiomometre.jpg";       terms = @("blood pressure measurement", "sphygmomanometer") },
  @{ file = "public\images\products\baume-levres.jpg";        terms = @("lip balm tube", "lipstick") },
  @{ file = "public\images\products\gel-hydroalcoolique.jpg"; terms = @("hand disinfectant", "alcohol gel", "antiseptic bottle") },
  @{ file = "public\images\products\completes-fer.jpg";       terms = @("food supplement pills", "medicine bottle pills", "capsules") },
  @{ file = "public\images\products\bandelettes.jpg";         terms = @("bandage plaster", "adhesive bandages", "first aid kit") }
)

function Search-Commons([string]$term) {
  $api = "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search" +
         "&gsrnamespace=6&gsrlimit=8&gsrsearch=" + [uri]::EscapeDataString("$term filetype:bitmap") +
         "&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=900"
  try {
    $resp = Invoke-WebRequest -Uri $api -UseBasicParsing -TimeoutSec 20
    $json = $resp.Content | ConvertFrom-Json
    if (-not $json.query) { return $null }
    $pages = $json.query.pages.PSObject.Properties.Value | Sort-Object { $_.index }
    foreach ($page in $pages) {
      $info = $page.imageinfo | Select-Object -First 1
      if (-not $info -or -not $info.thumburl) { continue }
      $meta = $info.extmetadata
      $mime = $meta.mime.value
      if ($mime -and $mime -notmatch "jpeg|png|webp") { continue }
      return @{
        url      = $info.thumburl
        page     = $info.descriptionurl
        artist   = if ($meta.Artist) { ($meta.Artist.value -replace "<[^>]+>", "") } else { "" }
        license  = if ($meta.LicenseShortName) { $meta.LicenseShortName.value } else { "" }
        title    = $page.title
      }
    }
  } catch { return $null }
  return $null
}

$jsonPath = "public\images\CREDITS.json"
$credits = if (Test-Path $jsonPath) { Get-Content $jsonPath -Raw | ConvertFrom-Json } else { @() }
$credits = @($credits)
$failed = @()
foreach ($t in $targets) {
  if (Test-Path $t.file) { continue }
  $found = $null
  foreach ($term in $t.terms) {
    $found = Search-Commons $term
    if ($found) { break }
  }
  if (-not $found) { $failed += $t.file; continue }
  try {
    Invoke-WebRequest -Uri $found.url -OutFile $t.file -UseBasicParsing -TimeoutSec 40
    $credits += [ordered]@{
      file    = $t.file
      source  = $found.page
      title   = $found.title
      artist  = $found.artist
      license = $found.license
    }
    Write-Host "OK  $($t.file)"
  } catch {
    $failed += $t.file
    Write-Host "ERR $($t.file): $($_.Exception.Message)"
  }
  Start-Sleep -Milliseconds 250
}

$credits | ConvertTo-Json -Depth 4 | Set-Content -Path $jsonPath -Encoding UTF8
Write-Host "`nTotal credits: $($credits.Count)  Still failed: $($failed.Count)"
$failed | ForEach-Object { Write-Host "FAILED: $_" }
