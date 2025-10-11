"use client"

import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

import type * as React from 'react'
import { useState, useRef, useCallback, useEffect } from 'react'
import { Upload, Download, X } from 'lucide-react'
import { Icon } from '@iconify/react'

// Updated interface to match new API response
interface FileData {
  id?: string
  fileName: string
  ext?: string
  size?: number          // Formatted size (e.g., "1.5 MB")
  sizeInText?: string          // Formatted size (e.g., "1.5 MB")
  sizeBytes?: number     // Raw size in bytes
  mimeType?: string
  storageKey?: string
  url?: string           // Content URL (for viewing/preview)
  downloadUrl?: string   // Download URL (for downloading)
  src?: string          // Alias for URL (backward compatibility)
  path?: string         // Path (backward compatibility)
  isPublic?: boolean
  uploadedAt?: string
}

export interface FileInputProps
  extends Omit<React.ComponentProps<'div'>, 'size' | 'color' | 'onChange'> {
  isDisabled?: boolean
  isReadOnly?: boolean
  isRequired?: boolean
  isError?: boolean
  isInvalid?: boolean
  errorMessage?: string
  hint?: string
  label?: string | React.ReactNode
  fullWidth?: boolean
  onFileChange?: (fileData: FileData | null) => void
  onFileUpload?: (file: File) => Promise<FileData>
  placeholder?: string
  showModeToggle?: boolean
  acceptedFileTypes?: string
  isUploading?: boolean
  value?: FileData | null
}

export function FileInput({
  className,
  fullWidth = true,
  label,
  isDisabled = false,
  isReadOnly = false,
  isRequired = false,
  isError = false,
  errorMessage,
  hint,
  isInvalid = false,
  onFileChange,
  onFileUpload,
  placeholder = 'Drop files here or click to browse',
  showModeToggle = true,
  acceptedFileTypes,
  isUploading: externalIsUploading = false,
  value,
  ...props
}: FileInputProps) {
  const [mode, setMode] = useState<"file" | "text">("file")
  const [fileData, setFileData] = useState<FileData | null>(value || null)
  const [textInput, setTextInput] = useState("")
  const [isDragging, setIsDragging] = useState(false)

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewError, setPreviewError] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isUploading = externalIsUploading

  useEffect(() => {
    setFileData(value || null)
    setPreviewError(false)

    if (value) {
      // Use the appropriate URL for preview
      const newPreviewUrl = value.url || value.src || value.path || null
      setPreviewUrl(newPreviewUrl)
    } else {
      setPreviewUrl(null)
    }
  }, [value])

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 B"
    const k = 1024
    const sizes = ["B", "KB", "MB", "GB", "TB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileIconByMimeType = (mimeType: string | undefined, ext: string | undefined) => {
    if (!mimeType && !ext) return "mdi:file"

    if (mimeType) {
      if (mimeType.startsWith("image/")) return "mdi:file-image"
      if (mimeType.startsWith("video/")) return "mdi:file-video"
      if (mimeType.startsWith("audio/")) return "mdi:file-music"
      if (mimeType.startsWith("text/")) return "mdi:file-document"
      if (mimeType.includes("pdf")) return "mdi:file-pdf-box"
      if (mimeType.includes("word") || mimeType.includes("msword")) return "mdi:file-word"
      if (mimeType.includes("excel") || mimeType.includes("spreadsheet")) return "mdi:file-excel"
      if (mimeType.includes("powerpoint") || mimeType.includes("presentation")) return "mdi:file-powerpoint"
      if (mimeType.includes("zip") || mimeType.includes("archive") || mimeType.includes("compressed")) return "mdi:file-zip"
      if (mimeType.includes("json")) return "mdi:code-json"
      if (mimeType.includes("javascript")) return "mdi:language-javascript"
      if (mimeType.includes("css")) return "mdi:language-css3"
      if (mimeType.includes("html")) return "mdi:language-html5"
    }

    // Handle by extension
    if (ext) {
      const extension = ext.toLowerCase()
      switch (extension) {
        case 'pdf': return "mdi:file-pdf-box"
        case 'doc':
        case 'docx': return "mdi:file-word"
        case 'xls':
        case 'xlsx': return "mdi:file-excel"
        case 'ppt':
        case 'pptx': return "mdi:file-powerpoint"
        case 'zip':
        case 'rar':
        case '7z': return "mdi:file-zip"
        case 'js':
        case 'jsx':
        case 'ts':
        case 'tsx': return "mdi:language-javascript"
        case 'css': return "mdi:language-css3"
        case 'html': return "mdi:language-html5"
        case 'json': return "mdi:code-json"
        case 'py': return "mdi:language-python"
        case 'java': return "mdi:language-java"
        case 'cpp':
        case 'cc':
        case 'c': return "mdi:language-c"
        case 'php': return "mdi:language-php"
        case 'rb': return "mdi:language-ruby"
        case 'go': return "mdi:language-go"
        case 'rs': return "mdi:language-rust"
        case 'swift': return "mdi:language-swift"
        case 'kt': return "mdi:language-kotlin"
        case 'sql': return "mdi:database"
        case 'md': return "mdi:language-markdown"
        case 'xml': return "mdi:file-xml"
        case 'csv': return "mdi:file-delimited"
        case 'txt': return "mdi:file-document-outline"
        case 'gdrive': return "mdi:google-drive"
        default: return "mdi:file"
      }
    }

    return "mdi:file"
  }

  const isImageMimeType = (mimeType: string | undefined): boolean => {
    return mimeType ? mimeType.startsWith("image/") : false
  }

  // Helper function to convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
    })
  }

  const handleFileSelect = async (file: File) => {
    if (isDisabled || isReadOnly) return

    try {
      let data: FileData

      if (onFileUpload) {
        data = await onFileUpload(file)
      } else {

        const base64Content = await fileToBase64(file)

        data = {
          fileName: file.name,
          ext: file.name.split(".").pop() || "",
          size: file.size,
          sizeInText: formatFileSize(file.size),
          sizeBytes: file.size,
          mimeType: file.type,
          path: "",
          url: "",
          src: base64Content,
          uploadedAt: new Date().toISOString(),
        }
      }

      if (!data) {
        console.error("Upload failed: No data returned")
        return
      }

      setFileData(data)
      setPreviewError(false)

      if (data.src && data.src.startsWith("data:image")) {
        setPreviewUrl(data.src)
      } else if (data.url && !data.url.startsWith("blob:")) {
        setPreviewUrl(data.url)
      } else {
        setPreviewUrl(null)
      }

      onFileChange?.(data)
    } catch (error) {
      console.error("Upload failed:", error)
    }
  }

  const parseBase64String = (base64: string): FileData | null => {
    try {
      const matches = base64.match(/^data:([^;]+);base64,(.+)$/)
      if (!matches) return null

      const mimeType = matches[1]
      const base64Data = matches[2]
      const sizeInBytes = Math.round((base64Data.length * 3) / 4)
      const ext = mimeType.split("/")[1] || "bin"
      const fileName = `file.${ext}`

      return {
        fileName,
        ext,
        size: sizeInBytes,
        sizeInText: formatFileSize(sizeInBytes),
        sizeBytes: sizeInBytes,
        mimeType,
        path: "",  // Don't use paths for base64
        url: "",   // Don't use URLs for base64
        src: base64,  // Keep the base64 data URL
        uploadedAt: new Date().toISOString(),
      }
    } catch {
      return null
    }
  }


  const handleTextInput = () => {
    if (!textInput.trim() || isDisabled || isReadOnly) return

    let data: FileData | null = null

    if (textInput.startsWith("data:")) {
      // Handle base64 data URL
      data = parseBase64String(textInput)
    } else if (textInput.includes("drive.google.com") ||
      textInput.includes("docs.google.com") ||
      textInput.includes("dropbox.com")) {
      // Handle public document URLs
      data = {
        fileName: "Document from URL",
        ext: "",  // Let backend detect
        size: 0,
        sizeInText: "Unknown",
        mimeType: "",
        path: "",
        url: "",
        src: textInput,  // Put the URL in src for backend to process
        uploadedAt: new Date().toISOString(),
      }
    } else if (textInput.startsWith("http://") || textInput.startsWith("https://")) {
      // Handle other URLs
      const urlParts = textInput.split('/')
      const fileName = urlParts[urlParts.length - 1] || "downloaded-file"
      const ext = fileName.includes('.') ? fileName.split('.').pop() || "" : ""

      data = {
        fileName,
        ext,
        size: 0,
        sizeInText: "Unknown",
        mimeType: "",
        path: "",
        url: "",
        src: textInput,  // Put the URL in src for backend to process
        uploadedAt: new Date().toISOString(),
      }
    } else {
      // Handle plain text input - convert to base64
      const textBlob = new Blob([textInput], { type: "text/plain" })
      const reader = new FileReader()

      reader.onload = () => {
        const base64Content = reader.result as string
        data = {
          fileName: "text-input.txt",
          ext: "txt",
          size: textBlob.size,
          sizeInText: formatFileSize(textBlob.size),
          sizeBytes: textBlob.size,
          mimeType: "text/plain",
          path: "",
          url: "",
          src: base64Content,  // Send as base64
          uploadedAt: new Date().toISOString(),
        }

        setFileData(data)
        setPreviewError(false)
        setPreviewUrl(null)
        onFileChange?.(data)
      }

      reader.readAsDataURL(textBlob)
      return  // Exit early since FileReader is async
    }

    if (data) {
      setFileData(data)
      setPreviewError(false)
      setPreviewUrl(data.src || null)
      onFileChange?.(data)
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    if (isDisabled || isReadOnly) return

    e.preventDefault()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }, [isDisabled, isReadOnly])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    if (isDisabled || isReadOnly) return
    e.preventDefault()
    setIsDragging(true)
  }, [isDisabled, isReadOnly])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const clearFile = () => {
    if (isDisabled || isReadOnly) return
    setFileData(null)
    setPreviewUrl(null)
    setPreviewError(false)
    setTextInput("")
    onFileChange?.(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const downloadFile = () => {
    if (!fileData) return

    // Use downloadUrl if available, otherwise fall back to url/src
    const downloadUrl = fileData.downloadUrl || fileData.url || fileData.src
    if (!downloadUrl) return

    const link = document.createElement("a")
    link.href = downloadUrl
    link.download = fileData.fileName

    // For downloads, we want to ensure the browser downloads rather than navigates
    if (fileData.downloadUrl) {
      // If we have a dedicated download URL, use it directly
      link.target = "_blank"
    }

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handlePreviewError = () => {
    setPreviewError(true)
  }

  return (
    <div
      className={cn(
        'space-y-3',
        'flex flex-col',
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {label && (
        <Label
          className={cn(
            'font-medium text-pyro-text-primary text-sm leading-tight',
            isRequired && 'after:ml-0.5 after:text-red-500 after:content-["*"]',
            'mb-2',
          )}
        >
          {label}
        </Label>
      )}

      <Card
        className={cn(
          'p-2 space-y-4 w-full',
          (isError || isInvalid) && 'border-destructive',
          isDisabled && 'opacity-50',
        )}
      >
        {showModeToggle && (
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Input Method</Label>
            <div className="flex items-center space-x-2">
              <Label className="text-sm">File</Label>
              <Switch
                checked={mode === "text"}
                onCheckedChange={(checked) => setMode(checked ? "text" : "file")}
                disabled={isDisabled}
              />
              <Label className="text-sm">Text</Label>
            </div>
          </div>
        )}

        {mode === "file" && !fileData && (
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-3 text-center transition-colors",
              isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25",
              (isUploading || isDisabled) && "opacity-50 pointer-events-none",
            )}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept={acceptedFileTypes}
              disabled={isDisabled}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFileSelect(file)
              }}
            />

            <div className="space-y-4">
              <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">
                  {isUploading ? "Uploading..." : placeholder}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {acceptedFileTypes ? `Accepts: ${acceptedFileTypes}` : "Supports all file types"}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || isDisabled}
              >
                Choose File
              </Button>
            </div>
          </div>
        )}

        {mode === "file" && fileData && !isUploading && (
          <div className="text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isDisabled}
            >
              Replace File
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept={acceptedFileTypes}
              disabled={isDisabled}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFileSelect(file)
              }}
            />
          </div>
        )}

        {mode === "text" && (
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              Paste base64 string, Google Drive/Docs URL, or text content
            </Label>
            <Textarea
              placeholder="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA... or https://drive.google.com/file/d/... or https://docs.google.com/document/d/..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              className="min-h-[100px] font-mono text-xs"
              disabled={isDisabled}
            />
            <Button
              onClick={handleTextInput}
              size="sm"
              className="w-full"
              disabled={isDisabled || !textInput.trim()}
            >
              Process Input
            </Button>
          </div>
        )}

        {fileData && (
          <div className="border rounded-lg p-2 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Icon
                  icon={getFileIconByMimeType(fileData.mimeType, fileData.ext)}
                  className="h-5 w-5 text-muted-foreground flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{fileData.fileName || 'Unknown file'}</p>
                  <p className="text-xs text-muted-foreground">
                    {fileData.sizeInText || 'Unknown size'} • {fileData.ext?.toUpperCase() || 'Unknown type'}
                    {fileData.id && (
                      <span className="ml-2 text-xs text-muted-foreground">ID: {fileData.id}</span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1 flex-shrink-0">
                {/* Show download button if we have a download URL or any URL */}
                {(fileData.downloadUrl || fileData.url || fileData.src) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={downloadFile}
                    className="h-8 w-8 p-0"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFile}
                  disabled={isDisabled || isReadOnly}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Show preview for images */}
            {isImageMimeType(fileData.mimeType) && previewUrl && !previewError && (
              <div className="mt-3 rounded-lg overflow-hidden bg-muted/10 border">
                <img
                  src={previewUrl}
                  alt={fileData.fileName}
                  className="max-h-48 w-auto mx-auto object-contain"
                  onError={handlePreviewError}
                />
              </div>
            )}
          </div>
        )}

        {hint && (
          <p className="text-xs text-muted-foreground">{hint}</p>
        )}

        {(isError || isInvalid) && errorMessage && (
          <p className="text-xs text-destructive">{errorMessage}</p>
        )}
      </Card>
    </div>
  )
}