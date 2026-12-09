$content = Get-Content 'C:\Users\RESEARCH PC\Downloads\TRANAT\scholar-practice\strata\SS1 CRS FOR BEGINNERS_350.json' -Raw
try {
    $json = $content | ConvertFrom-Json
    Write-Host "JSON is VALID"
    Write-Host "Bundles: $($json.structuralStrata.bundles.Count)"
    $total = 0
    foreach($b in $json.structuralStrata.bundles) {
        $qCount = 0
        foreach($s in $b.subjects) {
            $qCount += $s.questions.Count
        }
        $total += $qCount
        Write-Host "Bundle $($b.id): $($b.name) - $qCount questions"
    }
    Write-Host "Total: $total"
} catch {
    Write-Host "ERROR: $($_.Exception.Message)"
}