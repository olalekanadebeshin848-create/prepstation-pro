$content = Get-Content 'C:\Users\RESEARCH PC\Downloads\TRANAT\scholar-practice\strata\SS1 CRS FOR BEGINNERS.json' -Raw
$json = $content | ConvertFrom-Json

# Fix Bundle 4 - remove duplicate question (keep first occurrence of crs_b4_019)
$bundle4 = $json.structuralStrata.bundles | Where-Object { $_.id -eq 'strata_1_b4' }
$subject = $bundle4.subjects[0]
$seenIds = @{}
$uniqueQuestions = @()
foreach ($q in $subject.questions) {
    if (-not $seenIds.ContainsKey($q.id)) {
        $seenIds[$q.id] = $true
        $uniqueQuestions += $q
    } else {
        Write-Host "Removing duplicate: $($q.id)"
    }
}
$subject.questions = $uniqueQuestions
$subject.totalQuestions = $uniqueQuestions.Count
Write-Host "Bundle 4 now has $($uniqueQuestions.Count) questions"

# Save fixed file
$json | ConvertTo-Json -Depth 100 | Out-File -FilePath 'C:\Users\RESEARCH PC\Downloads\TRANAT\scholar-practice\strata\SS1 CRS FOR BEGINNERS_fixed.json' -Encoding UTF8
Write-Host "Fixed file saved"