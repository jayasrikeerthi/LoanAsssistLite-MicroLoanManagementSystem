$base = "$env:USERPROFILE\.m2\repository\org\springframework\boot"
$patterns = @('spring-boot-test*.jar','spring-boot-test-autoconfigure*.jar')
Add-Type -AssemblyName System.IO.Compression.FileSystem
foreach ($pattern in $patterns) {
    Get-ChildItem -Path $base -Recurse -Filter $pattern | ForEach-Object {
        $jarPath = $_.FullName
        $zip = [System.IO.Compression.ZipFile]::OpenRead($jarPath)
        $found = $false
        foreach ($entry in $zip.Entries) {
            if ($entry.FullName -match 'WebMvcTest|MockBean') {
                Write-Output "$($jarPath): $($entry.FullName)"
                $found = $true
            }
        }
        $zip.Dispose()
        if (-not $found) {
            Write-Output "$($jarPath): no match"
        }
    }
}