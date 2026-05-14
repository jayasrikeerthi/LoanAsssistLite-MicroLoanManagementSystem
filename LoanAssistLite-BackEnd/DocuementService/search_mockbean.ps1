$base = "$env:USERPROFILE\.m2\repository"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$count = 0
Get-ChildItem -Path $base -Recurse -Filter '*.jar' | ForEach-Object {
    $jarPath = $_.FullName
    try {
        $zip = [System.IO.Compression.ZipFile]::OpenRead($jarPath)
        foreach ($entry in $zip.Entries) {
            if ($entry.FullName -match 'MockBean|WebMvcTest') {
                Write-Output "$($jarPath): $($entry.FullName)"
                $count++
                if ($count -ge 20) { $zip.Dispose(); break 2 }
            }
        }
        $zip.Dispose()
    } catch {}
}
Write-Output "Found $count entries."