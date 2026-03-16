<?php
// upload.php
declare(strict_types=1);
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // adjust for your domains
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

$maxBytes = 20 * 1024 * 1024; // 20MB cap
$allowedImages = [
  'image/jpeg' => 'jpg',
  'image/png'  => 'png',
  'image/gif'  => 'gif',
  'image/webp' => 'webp',
];
$allowedDocs = [
  'application/pdf' => 'pdf',
  'application/msword' => 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
  'application/vnd.ms-excel' => 'xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' => 'xlsx',
  'text/plain' => 'txt',
];

function fail($msg) {
  echo json_encode(['success' => false, 'message' => $msg], JSON_UNESCAPED_SLASHES);
  exit;
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
  fail('No file or upload error.');
}

$tmpPath = $_FILES['file']['tmp_name'];
$origName = $_FILES['file']['name'];
$size = (int)$_FILES['file']['size'];
if ($size <= 0 || $size > $maxBytes) fail('File too large.');

// Try multiple methods to detect MIME type (fileinfo extension may not be available)
$mime = 'application/octet-stream';
if (function_exists('mime_content_type')) {
  // Method 1: mime_content_type (available on most hosts)
  $mime = mime_content_type($tmpPath) ?: $mime;
} elseif (class_exists('finfo')) {
  // Method 2: finfo class (requires fileinfo extension)
  $finfo = new finfo(FILEINFO_MIME_TYPE);
  $mime = $finfo->file($tmpPath) ?: $mime;
} else {
  // Method 3: Fallback to browser-provided MIME type
  // Less secure but functional when server extensions are limited
  $mime = $_FILES['file']['type'] ?: $mime;
}

$dirHint = isset($_POST['dir']) ? $_POST['dir'] : 'auto';
$isImage = array_key_exists($mime, $allowedImages);
$isDoc   = array_key_exists($mime, $allowedDocs);

if ($dirHint === 'images' && !$isImage) fail('Only images allowed in images directory.');
if ($dirHint === 'docs' && !$isDoc)     fail('Unsupported document type.');
if ($dirHint === 'auto' && !$isImage && !$isDoc) fail('Unsupported file type.');

$ext = $isImage ? $allowedImages[$mime] : $allowedDocs[$mime];
$baseUpload = __DIR__; // /upload directory (adjust if needed)
$sub = $isImage ? 'images' : 'docs';
$ym = date('Y/m'); // year/month sharding
$destDir = $baseUpload . '/' . $sub . '/' . $ym;

if (!is_dir($destDir) && !mkdir($destDir, 0775, true)) {
  fail('Cannot create upload directory.');
}

// security: block dangerous extensions just in case
$blocked = ['php','phtml','phar','sh','exe','js','html','htm','jsp','asp'];
if (in_array(strtolower($ext), $blocked, true)) fail('Extension not allowed.');

// unique filename
$rand = bin2hex(random_bytes(6));
$stored = sprintf('%s_%s.%s', date('YmdHis'), $rand, $ext);
$destPath = $destDir . '/' . $stored;

if (!move_uploaded_file($tmpPath, $destPath)) {
  fail('Failed to move uploaded file.');
}

// Build URL relative to /upload root
$relative = $sub . '/' . $ym . '/' . $stored;

echo json_encode([
  'success' => true,
  'url' => $relative,
  'stored_name' => $stored,
  'original_name' => $origName,
  'mime' => $mime,
  'size' => $size
], JSON_UNESCAPED_SLASHES);
