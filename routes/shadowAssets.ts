/*
 * DEMO ONLY - "Shadow IT" / forgotten assets for asset-discovery training.
 * Nothing here is linked from the shop UI. Every credential, host and record is fake.
 * The instructor answer key is in shadow-assets/ANSWER-KEY.md (not served).
 */
import express, { type Express, type Request, type Response } from 'express'
import serveIndex from 'serve-index'
import path from 'node:path'

const root = path.resolve('shadow-assets', 'www')

export function registerShadowAssets (app: Express) {
  /* 1. Forgotten 2019 partner portal (found via sitemap-old.xml or wordlists) */
  app.use('/legacy-portal', express.static(path.join(root, 'legacy-portal')))
  app.post('/legacy-portal/login', express.urlencoded({ extended: false }), (req: Request, res: Response) => {
    res.status(401).send('<p>Invalid credentials. Partner portal v1.4 (unsupported since 2020)</p>')
  })

  /* 2. Deprecated v0 API still running beside the current API */
  app.get('/api/v0', (req: Request, res: Response) => {
    res.set('X-API-Version', '0.9-deprecated')
    res.json({ service: 'juice-legacy-api', version: '0.9', deprecated: true, endpoints: ['/api/v0/status', '/api/v0/customers'] })
  })
  app.get('/api/v0/status', (req: Request, res: Response) => {
    res.json({ status: 'ok', db: 'legacy-db01.corp.invalid:5432', owner: 'team-partner-integrations (disbanded)', lastDeploy: '2020-02-11' })
  })
  app.get('/api/v0/customers', (req: Request, res: Response) => {
    res.json({
      note: 'FAKE DEMO DATA',
      customers: [
        { id: 1, name: 'Demo Customer A', email: 'a@example.invalid', tier: 'gold' },
        { id: 2, name: 'Demo Customer B', email: 'b@example.invalid', tier: 'silver' },
        { id: 3, name: 'Demo Customer C', email: 'c@example.invalid', tier: 'bronze' }
      ]
    })
  })

  /* 3. Abandoned staging environment */
  app.use('/staging', express.static(path.join(root, 'staging')))
  app.get('/staging/health', (req: Request, res: Response) => {
    res.json({ env: 'staging', build: '2.3.1-rc4', debug: true, upstreams: ['10.20.30.41:8080', 'reports-old.corp.invalid', 'jenkins-legacy.corp.invalid'] })
  })

  /* 4. Old backup folder with directory listing */
  app.use('/backup', serveIndex(path.join(root, 'backup'), { icons: true, view: 'details' }))
  app.use('/backup', express.static(path.join(root, 'backup'), { dotfiles: 'allow' }))

  /* 5. Leftover files in the web root */
  app.get('/.env.old', (req: Request, res: Response) => { res.type('text/plain').sendFile(path.join(root, 'env.old')) })
  app.get('/sitemap-old.xml', (req: Request, res: Response) => { res.type('application/xml').sendFile(path.join(root, 'sitemap-old.xml')) })
}
