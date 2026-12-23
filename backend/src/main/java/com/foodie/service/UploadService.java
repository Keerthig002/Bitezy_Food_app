package com.foodie.service;

import com.foodie.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Set;
import java.util.UUID;

/** Stores uploads on local disk. On hosts with ephemeral disks (Render free, etc.) mount a persistent disk or paste image URLs instead. */
@Service
public class UploadService {
  private static final Set<String> EXT = Set.of("jpg", "jpeg", "png", "webp", "gif");
  private final Path dir;

  public UploadService(@Value("${app.upload-dir}") String uploadDir) throws IOException {
    this.dir = Paths.get(uploadDir).toAbsolutePath();
    Files.createDirectories(dir);
  }

  public String save(MultipartFile f) {
    if (f == null || f.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "No file uploaded");
    String name = f.getOriginalFilename() == null ? "" : f.getOriginalFilename();
    String ext = name.contains(".") ? name.substring(name.lastIndexOf('.') + 1).toLowerCase() : "";
    String ct = f.getContentType() == null ? "" : f.getContentType();
    if (!EXT.contains(ext) || !ct.startsWith("image/")) throw new ApiException(HttpStatus.BAD_REQUEST, "Only JPG, PNG, WEBP or GIF images are allowed");
    String stored = UUID.randomUUID() + "." + ext;
    try { Files.copy(f.getInputStream(), dir.resolve(stored), StandardCopyOption.REPLACE_EXISTING); }
    catch (IOException e) { throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not store the file"); }
    return "/uploads/" + stored;
  }
}
