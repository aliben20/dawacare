# Downloads freely-licensed photos from Wikimedia Commons for the demo catalogue.
# Each entry: target file -> search terms (first match wins). Writes credits JSON.
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$targets = @(
  @{ file = "public\images\categories\medicaments.jpg";      terms = @("paracetamol tablets blister pack", "medicine tablets pack") },
  @{ file = "public\images\categories\soins-visage.jpg";     terms = @("face cream jar cosmetics", "moisturiser cream jar") },
  @{ file = "public\images\categories\complements.jpg";      terms = @("dietary supplement capsules bottle", "vitamin supplements bottles") },
  @{ file = "public\images\categories\bebe-maman.jpg";       terms = @("baby bottle", "baby pacifier") },
  @{ file = "public\images\categories\materiel-medical.jpg"; terms = @("blood pressure monitor", "digital thermometer") },
  @{ file = "public\images\categories\hygiene.jpg";          terms = @("bar soap", "hand sanitizer gel bottle") },
  @{ file = "public\images\products\paracetamol-500.jpg";    terms = @("paracetamol box medicine", "paracetamol tablets") },
  @{ file = "public\images\products\vitamine-c.jpg";         terms = @("vitamin c tablets bottle", "ascorbic acid tablets") },
  @{ file = "public\images\products\sirop-toux.jpg";         terms = @("cough syrup bottle", "syrup medicine bottle") },
  @{ file = "public\images\products\serum-physiologique.jpg";terms = @("saline solution bottle", "nasal spray") },
  @{ file = "public\images\products\creme-hydratante.jpg";   terms = @("moisturizing cream", "body lotion bottle") },
  @{ file = "public\images\products\protection-solaire.jpg"; terms = @("sunscreen bottle", "sunscreen lotion") },
  @{ file = "public\images\products\thermometre.jpg";        terms = @("infrared thermometer forehead", "medical digital thermometer") },
  @{ file = "public\images\products\tensiomometre.jpg";      terms = @("sphygmomanometer", "blood pressure cuff") },
  @{ file = "public\images\products\baume-levres.jpg";       terms = @("lip balm", "lipstick cosmetics") },
  @{ file = "public\images\products\gel-hydroalcoolique.jpg";terms = @("hand sanitizer", "antiseptic gel") },
  @{ file = "public\images\products\completes-fer.jpg";      terms = @("iron supplement tablets", "pills bottle vitamins") },
  @{ file = "public\images\products\bandelettes.jpg";        terms = @("adhesive bandage plaster", "band aid") }
)

function Search-Commons([string]$term) {
  $api = "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search" +
         "&gsrnamespace=6&gsrlimit=6&gsrsearch=" + [uri]::EscapeDataString("$term filetype:bitmap") +
         "&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=900"
  try {
    $resp = Invoke-WebRequest -Uri $api -UseBasicParsing -TimeoutSec 20
    $json = $resp.Content | ConvertFrom-Json
    if (-not $json.query) { return $null }
    $pages = $json.query.pages.PSObject.Properties.Value | Sort-Object { $_.index }
    foreach ($page in $pages) {
      $info = $page.imageinfo | Select-Object -First 1
      if (-not $info -or -not $info.thumburl) { continue }
      $mime = $info.extmetadata.mime.value
      if ($mime -and $mime -notmatch "jpeg|png|webp") { continue }
      $meta = $info.extmetadata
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

$credits = @()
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
  Start-Sleep -Milliseconds 300
}

$credits | ConvertTo-Json -Depth 4 | Set-Content -Path "public\images\CREDITS.json" -Encoding UTF8
Write-Host "`nDownloaded: $($credits.Count)  Failed: $($failed.Count)"
$failed | ForEach-Object { Write-Host "FAILED: $_" }
