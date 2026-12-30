param(
    [Parameter(Mandatory)][string]$BaseUrl,
    [switch]$ConfirmDisposableDatabase
)
$ErrorActionPreference = 'Stop'
if (!$ConfirmDisposableDatabase) { throw 'Run only against a disposable database and pass -ConfirmDisposableDatabase.' }
$base = $BaseUrl.TrimEnd('/')
$categoryId = $null
$itemId = $null
try {
    $category = Invoke-RestMethod -NoProxy -Method Post -Uri "$base/api/Categories?category=IntegrationTestCategory"
    $categoryId = $category.id
    $item = Invoke-RestMethod -NoProxy -Method Post -Uri "$base/api/Items" -Form @{
        Name = 'Integration test item'; Price = '12.50'; CategoryId = "$categoryId"
    }
    $itemId = $item.id
    $found = Invoke-RestMethod -NoProxy -Uri "$base/api/Items/$itemId"
    if ($found.name -ne 'Integration test item') { throw 'Item lookup mismatch.' }
    $members = @(Invoke-RestMethod -NoProxy -Uri "$base/api/Items/ItemsWithCategory/$categoryId")
    if ($members.Count -ne 1) { throw 'Category item lookup mismatch.' }
    $updated = Invoke-RestMethod -NoProxy -Method Put -Uri "$base/api/Items/$itemId" -Form @{
        Name = 'Updated test item'; Price = '15.25'; CategoryId = "$categoryId"
    }
    if ($updated.price -ne 15.25) { throw 'Item update mismatch.' }
    Invoke-RestMethod -NoProxy -Method Patch -Uri "$base/api/Items/$itemId/activation" -ContentType 'application/json' -Body '{"isActive":false}'
    $found = Invoke-RestMethod -NoProxy -Uri "$base/api/Items/$itemId"
    if ($found.isActive) { throw 'Item activation mismatch.' }
    Invoke-RestMethod -NoProxy -Method Delete -Uri "$base/api/Items/$itemId"
    $itemId = $null
    Invoke-RestMethod -NoProxy -Method Delete -Uri "$base/api/Categories/$categoryId"
    $categoryId = $null
    Write-Output 'Catalog CRUD integration checks passed.'
}
finally {
    if ($itemId) { try { Invoke-RestMethod -NoProxy -Method Delete -Uri "$base/api/Items/$itemId" } catch { Write-Warning 'Test item cleanup failed.' } }
    if ($categoryId) { try { Invoke-RestMethod -NoProxy -Method Delete -Uri "$base/api/Categories/$categoryId" } catch { Write-Warning 'Test category cleanup failed.' } }
}
