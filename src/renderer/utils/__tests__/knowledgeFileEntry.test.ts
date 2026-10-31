import { beforeEach, describe, expect, it, vi } from 'vitest'

import { resolveKnowledgeFileData, resolveKnowledgeFileMetadataEntryData } from '../knowledgeFileEntry'

const { requestMock } = vi.hoisted(() => ({ requestMock: vi.fn() }))
vi.mock('@renderer/ipc', () => ({ ipcApi: { request: requestMock } }))

describe('knowledgeFileEntry', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    requestMock.mockResolvedValue({ kind: 'file' })
    Object.defineProperty(window, 'api', {
      configurable: true,
      value: {
        file: {}
      }
    })
  })

  it('creates knowledge file item data from an external path', async () => {
    await expect(resolveKnowledgeFileData('/tmp/report.pdf')).resolves.toEqual({
      source: '/tmp/report.pdf',
      path: '/tmp/report.pdf'
    })
  })

  it('uses the FileMetadata path when resolving legacy selected file metadata', async () => {
    await expect(
      resolveKnowledgeFileMetadataEntryData({
        id: 'legacy-file',
        name: 'storage-name.pdf',
        origin_name: 'Original Name.pdf',
        path: '/external/from-metadata.pdf',
        size: 1024,
        ext: '.pdf',
        type: 'document',
        created_at: '2026-04-21T10:00:00+08:00',
        count: 1
      })
    ).resolves.toEqual({
      source: '/external/from-metadata.pdf',
      path: '/external/from-metadata.pdf'
    })
  })

  it.each([null, { kind: 'directory' }])('rejects unavailable file metadata %j', async (metadata) => {
    requestMock.mockResolvedValue(metadata)
    await expect(resolveKnowledgeFileData('/tmp/missing.pdf')).rejects.toThrow()
    expect(requestMock).toHaveBeenCalledWith('file.get_metadata', { kind: 'path', path: '/tmp/missing.pdf' })
  })

  it('propagates metadata lookup failures so callers can skip the file', async () => {
    requestMock.mockRejectedValue(new Error('IPC unavailable'))
    await expect(resolveKnowledgeFileData('/tmp/report.pdf')).rejects.toThrow('IPC unavailable')
  })

  it('rejects blank paths before creating item data', async () => {
    await expect(resolveKnowledgeFileData('  ', 'report.pdf')).rejects.toThrow(
      'Failed to resolve a local path for "report.pdf"'
    )
  })

  it('rejects relative paths before creating item data', async () => {
    await expect(resolveKnowledgeFileData('docs/report.pdf', 'report.pdf')).rejects.toThrow(
      'Failed to resolve an absolute local path for "report.pdf"'
    )
  })

  it('rejects file urls before creating item data', async () => {
    await expect(resolveKnowledgeFileData('file:///tmp/report.pdf', 'report.pdf')).rejects.toThrow(
      'Failed to resolve an absolute local path for "report.pdf"'
    )
  })
})
