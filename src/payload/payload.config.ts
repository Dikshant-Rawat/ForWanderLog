import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { Admins } from './collections/Admins'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { Media } from './collections/Media'

export default buildConfig({
  admin: {
    user: Admins.slug,
    importMap: {
      baseDir: __dirname,
    },
  },
  collections: [
    Admins,
    Folders,
    Tags,
    Media,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'your-secret-key',
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL || '',
    },
  }),
  typescript: {
    outputFile: './src/payload/payload-types.ts',
  },
})