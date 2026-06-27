const path = require('path')
const ci = require('miniprogram-ci')
require('dotenv').config()

const appid = process.env.WX_APPID
const version = process.env.VERSION || '1.0.0'
const desc = process.env.DESC || 'AI Coding demo upload'

if (!appid) {
  console.error('缺少 WX_APPID。请先复制 .env.example 为 .env，并填写自己的小程序 AppID。')
  process.exit(1)
}

const privateKeyPath =
  process.env.WX_PRIVATE_KEY_PATH ||
  path.resolve(process.cwd(), `private.${appid}.key`)

const project = new ci.Project({
  appid,
  type: 'miniProgram',
  projectPath: process.cwd(),
  privateKeyPath,
  ignores: [
    'node_modules/**/*',
    '.git/**/*',
    'docs/**/*',
    '*.mp4',
    '.env',
    'private.*.key',
    'project.private.config.json'
  ]
})

ci.upload({
  project,
  version,
  desc,
  setting: {
    es6: true,
    minify: true,
    minifyJS: true,
    minifyWXML: true,
    minifyWXSS: true
  },
  robot: 1,
  onProgressUpdate: console.log
})
  .then((res) => {
    console.log('上传成功：', res)
  })
  .catch((err) => {
    console.error('上传失败：', err)
    process.exit(1)
  })
