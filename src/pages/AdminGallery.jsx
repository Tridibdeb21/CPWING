import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Images, Trash2, Upload } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { supabase } from '../lib/supabase'
import { PageShell, SpotlightCard } from '../components/DesignUI'

const BUCKET = 'site-gallery'
const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp'])

const legacyPhotos = [
  ...['first.jpg', 'second.jpg', 'third.jpg', 'fourth.jpg', 'fifth.jpg', 'sixth.jpg', 'seventh.jpg', 'eightt.jpg', 'ninth.jpg', 'tenth.jpg']
    .map((file, index) => ({ file, title: `Campus highlight ${String(index + 1).padStart(2, '0')}`, show_on_home: true, show_in_gallery: false })),
  { file: 'iupc1.jpg', title: 'ICPC 2025', show_on_home: false, show_in_gallery: true },
  { file: 'iupc2.jpg', title: 'CUET IUPC 2025', show_on_home: false, show_in_gallery: true },
  { file: 'iupc3.jpg', title: 'BUET IUPC 2026', show_on_home: false, show_in_gallery: true },
  { file: 'iupc4.jpg', title: 'DUET IUPC 2025', show_on_home: false, show_in_gallery: true },
  { file: 'iupc5.jpg', title: 'AUST IUPC 2025', show_on_home: false, show_in_gallery: true },
  { file: 'iupc6.jpg', title: 'IIUC IUPC 2025', show_on_home: false, show_in_gallery: true },
  { file: 'icpc2024.jpg', title: 'ICPC 2024', show_on_home: false, show_in_gallery: true },
  { file: 'icpc2023.jpg', title: 'ICPC 2023', show_on_home: false, show_in_gallery: true },
  { file: 'ncpc2020.jpg', title: 'NCPC 2020', show_on_home: false, show_in_gallery: true }
]

const withPublicUrl = (image) => ({
  ...image,
  publicUrl: supabase.storage.from(BUCKET).getPublicUrl(image.storage_path).data.publicUrl
})

const AdminGallery = () => {
  const { user, loading } = useAuth()
  const [isAdmin, setIsAdmin] = useState(null)
  const [images, setImages] = useState([])
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [showOnHome, setShowOnHome] = useState(false)
  const [showInGallery, setShowInGallery] = useState(true)
  const [saving, setSaving] = useState(false)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const fileInput = useRef(null)

  useEffect(() => {
    if (!user) return

    const loadGallery = async () => {
      const { data: admin, error: adminError } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle()
      if (adminError) {
        setError(adminError.message)
        setIsAdmin(false)
        return
      }

      setIsAdmin(Boolean(admin))
      if (!admin) return

      const { data, error: galleryError } = await supabase
        .from('gallery_images')
        .select('id, title, storage_path, show_on_home, show_in_gallery, display_order, created_at')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true })
      if (galleryError) setError(galleryError.message)
      else setImages((data ?? []).map(withPublicUrl))
    }

    loadGallery()
  }, [user])

  const refreshImages = async () => {
    const { data, error: galleryError } = await supabase
      .from('gallery_images')
      .select('id, title, storage_path, show_on_home, show_in_gallery, display_order, created_at')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true })
    if (galleryError) return galleryError
    setImages((data ?? []).map(withPublicUrl))
    return null
  }

  const uploadImage = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')
    if (!file) return setError('Choose an image to upload.')
    if (!title.trim()) return setError('Enter a title for this image.')
    if (!showOnHome && !showInGallery) return setError('Choose at least one place to show this image.')
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) return setError('Use a JPEG, PNG, GIF, or WebP image.')
    if (file.size > MAX_FILE_SIZE) return setError('Images must be 10 MB or smaller.')

    setSaving(true)
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const storagePath = `${user.id}/${crypto.randomUUID()}-${safeName}`
    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(storagePath, file, {
      contentType: file.type,
      upsert: false
    })
    if (uploadError) {
      setError(uploadError.message)
      setSaving(false)
      return
    }

    const imageRecord = {
      title: title.trim(),
      storage_path: storagePath,
      show_on_home: showOnHome,
      show_in_gallery: showInGallery,
      display_order: images.length,
      created_by: user.id
    }
    const { error: insertError } = await supabase.from('gallery_images').insert(imageRecord)
    if (insertError) {
      setError(insertError.message)
      const { error: cleanupError } = await supabase.storage.from(BUCKET).remove([storagePath])
      if (cleanupError) setError(`${insertError.message} The uploaded image could not be cleaned up: ${cleanupError.message}`)
    } else {
      const refreshError = await refreshImages()
      if (refreshError) setError(refreshError.message)
      else setStatus('Image uploaded to the selected gallery sections.')
      setTitle('')
      setFile(null)
      setShowOnHome(false)
      setShowInGallery(true)
      if (fileInput.current) fileInput.current.value = ''
    }
    setSaving(false)
  }

  const importLegacyImages = async () => {
    setError('')
    setStatus('')
    setImporting(true)
    const legacyPaths = legacyPhotos.map((photo) => `legacy/${photo.file}`)
    const { data: existing, error: existingError } = await supabase
      .from('gallery_images')
      .select('storage_path')
      .in('storage_path', legacyPaths)
    if (existingError) {
      setError(existingError.message)
      setImporting(false)
      return
    }

    const existingPaths = new Set((existing ?? []).map((image) => image.storage_path))
    let imported = 0
    const failures = []

    for (const [index, photo] of legacyPhotos.entries()) {
      const storagePath = `legacy/${photo.file}`
      if (existingPaths.has(storagePath)) continue

      try {
        const response = await fetch(`/gallery/${photo.file}`)
        if (!response.ok) {
          failures.push(`${photo.file}: local image request failed (${response.status}).`)
          continue
        }

        const imageBlob = await response.blob()
        const contentType = response.headers.get('content-type') || imageBlob.type
        const { error: uploadError } = await supabase.storage.from(BUCKET).upload(storagePath, imageBlob, {
          contentType,
          upsert: true
        })
        if (uploadError) {
          failures.push(`${photo.file}: ${uploadError.message}`)
          continue
        }

        const { error: insertError } = await supabase.from('gallery_images').insert({
          title: photo.title,
          storage_path: storagePath,
          show_on_home: photo.show_on_home,
          show_in_gallery: photo.show_in_gallery,
          display_order: index,
          created_by: user.id
        })
        if (insertError) {
          const { error: cleanupError } = await supabase.storage.from(BUCKET).remove([storagePath])
          failures.push(`${photo.file}: ${insertError.message}${cleanupError ? ` Image cleanup failed: ${cleanupError.message}` : ''}`)
          continue
        }
        imported += 1
      } catch (importError) {
        failures.push(`${photo.file}: ${importError instanceof Error ? importError.message : 'Import failed.'}`)
      }
    }

    const skipped = legacyPhotos.length - imported - failures.length
    const refreshError = await refreshImages()
    if (refreshError) failures.push(`Gallery refresh failed: ${refreshError.message}`)
    setStatus(`Imported ${imported} image${imported === 1 ? '' : 's'}; skipped ${skipped} already imported.`)
    if (failures.length) setError(failures.join(' '))
    setImporting(false)
  }

  const deleteImage = async (image) => {
    if (!window.confirm(`Delete "${image.title}" from the site gallery?`)) return
    setError('')
    setStatus('')
    const { error: deleteError } = await supabase.from('gallery_images').delete().eq('id', image.id)
    if (deleteError) {
      setError(deleteError.message)
      return
    }

    setImages((current) => current.filter((item) => item.id !== image.id))
    const { error: storageError } = await supabase.storage.from(BUCKET).remove([image.storage_path])
    if (storageError) setError(`Image removed from the galleries, but its storage file could not be deleted: ${storageError.message}`)
    else setStatus('Image deleted from Supabase Storage and the galleries.')
  }

  if (loading) return <div className="container auth-loading">Checking your access...</div>
  if (!user) return <Navigate to="/login" replace />
  if (isAdmin === null) return <div className="container auth-loading">Checking your admin access...</div>
  if (!isAdmin && !error) return <Navigate to="/dashboard" replace />
  if (error && !isAdmin) return <div className="container auth-loading" role="alert">Unable to verify admin access: {error}</div>

  return (
    <PageShell accent="amber">
      <div className="container dashboard-page animate-fade-in">
        <p className="eyebrow"><Images size={14} /> ADMIN MEDIA</p>
        <h1>Manage site <span className="font-serif-accent text-gradient">gallery</span></h1>
        <p className="dashboard-subtitle">Upload images to Supabase Storage, choose where they appear, or delete them from the Home highlights and Gallery page.</p>

        <SpotlightCard as="form" className="admin-gallery-upload" onSubmit={uploadImage}>
          <label htmlFor="gallery-image-title">Image title</label>
          <input id="gallery-image-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required placeholder="Campus contest moment" />
          <label htmlFor="gallery-image-file">Image file <span>(JPEG, PNG, GIF, or WebP; max 10 MB)</span></label>
          <input ref={fileInput} id="gallery-image-file" type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
          {file && <span className="admin-gallery-file"><ImagePlus size={16} />{file.name}</span>}
          <fieldset className="admin-gallery-placement">
            <legend>Show this image in</legend>
            <label><input type="checkbox" checked={showOnHome} onChange={(event) => setShowOnHome(event.target.checked)} /> Home highlights</label>
            <label><input type="checkbox" checked={showInGallery} onChange={(event) => setShowInGallery(event.target.checked)} /> Gallery page</label>
          </fieldset>
          {error && <p className="form-message form-error" role="alert">{error}</p>}
          {status && <p className="form-message form-success" role="status">{status}</p>}
          <button className="btn-primary" type="submit" disabled={saving || importing}><Upload size={17} />{saving ? 'Uploading...' : 'Upload image'}</button>
        </SpotlightCard>

        <SpotlightCard className="admin-gallery-import">
          <div>
            <strong>Move the current local photos into Supabase</strong>
            <p>Import the 19 existing Home and Gallery images. Already imported files are skipped, so you can safely retry if an import is interrupted.</p>
          </div>
          <button className="btn-secondary" type="button" onClick={importLegacyImages} disabled={importing || saving}>
            <Images size={17} />{importing ? 'Importing current photos...' : 'Import existing photos'}
          </button>
        </SpotlightCard>

        <div className="admin-gallery-heading">
          <h2>Stored images</h2>
          <span>{images.length} total</span>
        </div>
        {images.length === 0 ? (
          <div className="dashboard-empty-state">No Supabase gallery images yet. Import the existing photos or upload a new one.</div>
        ) : (
          <div className="admin-gallery-grid">
            {images.map((image) => (
              <SpotlightCard as="article" className="admin-gallery-item" key={image.id}>
                <img src={image.publicUrl} alt={image.title} loading="lazy" />
                <div className="admin-gallery-item-info">
                  <strong>{image.title}</strong>
                  <span>{[image.show_on_home && 'Home', image.show_in_gallery && 'Gallery'].filter(Boolean).join(' · ')}</span>
                </div>
                <button className="btn-secondary admin-gallery-delete" type="button" onClick={() => deleteImage(image)} aria-label={`Delete ${image.title}`}>
                  <Trash2 size={16} /> Delete
                </button>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  )
}

export default AdminGallery
