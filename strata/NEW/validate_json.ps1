$content = Get-Content 'C:\Users\RESEARCH PC\Downloads\TRANAT\scholar-practice\strata\SS1 CRS FOR BEGINNERS.json' -Raw
try {
    $json = $content | ConvertFrom-Json
    Write-Host "JSON is VALID"
    Write-Host "Bundles count: $($json.structuralStrata.bundles.Count)"
    foreach($b in $json.structuralStrata.bundles) {
        $qCount = 0
        foreach($s in $b.subjects) {
            $qCount += $s.questions.Count
        }
        Write-Host "Bundle $($b.id): $($b.name) - $qCount questions"
    }
} catch {
    Write-Host "JSON ERROR: $($_.Exception.Message)"
    if ($_.ErrorRecord.InvocationInfo.PositionMessage) {
        Write-Host "Position: $($_.ErrorRecord.InvocationInfo.PositionMessage)"
    }
}