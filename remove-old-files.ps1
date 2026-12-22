# Run once from the project folder, after copying the new files over the old ones. Everything stays in git history.
$old = @(
  'app/(shop)/loading.tsx', 'app/(shop)/products/[slug]/loading.tsx', 'app/(shop)/learn/[slug]/loading.tsx', 'app/(shop)/(narrow)/info/[slug]',
  'app/(shop)/shop/loading.tsx', 'components/Skeletons.tsx',
  'app/logo.png', 'app/(shop)/logo.png', 'components/TrustStrip.tsx', 'components/ProductCarousel.tsx',
  'public/Firefly_Resize.png', 'public/logo-email.png', 'public/logo-email1.png', 'public/logo3.png', 'public/paytm1.png', 'public/preview.jpg', 'public/payment/upi.png',
  'public/fonts/Syne-Bold.ttf', 'public/fonts/Syne-ExtraBold.ttf', 'public/fonts/Syne-Medium.ttf', 'public/fonts/Syne-Regular.ttf', 'public/fonts/Syne-SemiBold.ttf',
  'littel-leap-v10'
)
if (-not (Test-Path 'next.config.mjs') -or -not (Test-Path 'prisma/schema.prisma')) { Write-Error 'Run this from the littel-leap-v11 folder.'; exit 1 }
foreach ($f in $old) {
  if (Test-Path -LiteralPath $f) { Remove-Item -LiteralPath $f -Recurse -Force; Write-Host "removed  $f" } else { Write-Host "already gone  $f" }
}
