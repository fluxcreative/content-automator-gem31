<?php
/**
 * receive image and convert to webp to load faster on front end.
 */

// server
ini_set('memory_limit', '512M'); // ensure this is large enough for your images
$secret_key = "PASTE_YOUR_SHARED_SECRET_HERE"; 

$headers = getallheaders();

// security
if (!isset($headers['X-Api-Key']) || $headers['X-Api-Key'] !== $secret_key) {
    http_response_code(403);
    die("Unauthorized.");
}

// incoming data parsing
$json_input = file_get_contents('php://input');
$data = json_decode($json_input, true);

if ($data && isset($data['image_data'])) {
    $image_binary = base64_decode($data['image_data']);
    $png_filename = (isset($data['file_name'])) ? basename($data['file_name']) : "daily_image.png";
    $webp_filename = str_replace('.png', '.webp', $png_filename);

    // save PNG
    if (file_put_contents($png_filename, $image_binary)) {
        
        // convert to WEBP
        $src_img = @imagecreatefrompng($png_filename);
        
        if ($src_img) {
            imagepalettetotruecolor($src_img);
            imagealphablending($src_img, true);
            imagesavealpha($src_img, true);
            
            // quality - 85% - good enough for web use, adjust as needed
            if (imagewebp($src_img, $webp_filename, 85)) {
                $status = "Success: Saved PNG and WebP.";
            } else {
                $status = "Partial Success: PNG saved, WebP conversion failed.";
            }
            
            imagedestroy($src_img);
            echo $status;
        } else {
            echo "Partial Success: PNG saved, could not create resource for WebP.";
        }
        
    } else {
        http_response_code(500);
        echo "Error: Failed to write to disk.";
    }
} else {
    http_response_code(400);
    echo "Invalid data received.";
}
?>