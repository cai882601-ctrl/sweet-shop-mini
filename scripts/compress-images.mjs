/**
 * 图片压缩脚本
 * 将大图片压缩至合理大小
 */
import sharp from 'sharp'
import { readdir, stat } from 'fs/promises'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const projectRoot = join(__dirname, '..')

// 需要压缩的图片列表
const imagesToCompress = [
  {
    input: 'src/static/images/brand/elephant-mascot.png',
    output: 'src/static/images/brand/elephant-mascot.png',
    maxWidth: 400,
    quality: 80
  },
  {
    input: 'src/static/images/brand/elephant-kitchen-scene.png',
    output: 'src/static/images/brand/elephant-kitchen-scene.png',
    maxWidth: 600,
    quality: 80
  },
  {
    input: 'src/static/images/brand/elephant-emotions.png',
    output: 'src/static/images/brand/elephant-emotions.png',
    maxWidth: 600,
    quality: 80
  }
]

async function getFileSize(filePath) {
  const stats = await stat(filePath)
  return stats.size
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

async function compressImage({ input, output, maxWidth, quality }) {
  const inputPath = join(projectRoot, input)
  const outputPath = join(projectRoot, output)

  try {
    const originalSize = await getFileSize(inputPath)
    console.log(`\n处理: ${input}`)
    console.log(`  原始大小: ${formatSize(originalSize)}`)

    // 读取图片并压缩
    await sharp(inputPath)
      .resize(maxWidth, null, {
        withoutEnlargement: true,
        fit: 'inside'
      })
      .png({
        quality: quality,
        compressionLevel: 9,
        palette: true
      })
      .toFile(outputPath + '.tmp')

    // 替换原文件
    const { rename } = await import('fs/promises')
    await rename(outputPath + '.tmp', outputPath)

    const newSize = await getFileSize(outputPath)
    const savings = ((originalSize - newSize) / originalSize * 100).toFixed(1)

    console.log(`  压缩后: ${formatSize(newSize)}`)
    console.log(`  节省: ${savings}%`)

    return { input, originalSize, newSize, savings }
  } catch (error) {
    console.error(`  错误: ${error.message}`)
    return { input, error: error.message }
  }
}

async function main() {
  console.log('='.repeat(50))
  console.log('图片压缩工具')
  console.log('='.repeat(50))

  const results = []

  for (const config of imagesToCompress) {
    const result = await compressImage(config)
    results.push(result)
  }

  console.log('\n' + '='.repeat(50))
  console.log('压缩完成汇总:')
  console.log('='.repeat(50))

  let totalOriginal = 0
  let totalNew = 0

  for (const r of results) {
    if (!r.error) {
      totalOriginal += r.originalSize
      totalNew += r.newSize
    }
  }

  console.log(`总原始大小: ${formatSize(totalOriginal)}`)
  console.log(`总压缩后: ${formatSize(totalNew)}`)
  console.log(`总节省: ${((totalOriginal - totalNew) / totalOriginal * 100).toFixed(1)}%`)
}

main().catch(console.error)
