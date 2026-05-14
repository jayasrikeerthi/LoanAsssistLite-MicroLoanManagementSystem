$base = "$env:USERPROFILE\.m2\repository\org\springframework\boot"
Add-Type -AssemblyName System.IO.Compression.FileSystem
Get-ChildItem -Path $base -Recurse -Filter '*.jar' | ForEach-Object {
    $jarPath = $_.FullName
    try {
        $zip = [System.IO.Compression.ZipFile]::OpenRead($jarPath)
        foreach ($entry in $zip.Entries) {
            if ($entry.FullName -like '*test*mock*mockito*') {
                Write-Output ($jarPath + ': ' + $entry.FullName)
                break
            }
        }
        $zip.Dispose()
    } catch {}
}