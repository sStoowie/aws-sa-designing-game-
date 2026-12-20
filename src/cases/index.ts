import { windowsPdpa } from './windows-pdpa'
import { vmwareMigration } from './vmware-migration'
import { flashSale } from './flash-sale'
import { serverlessStartup } from './serverless-startup'
import { insuranceDr } from './insurance-dr'
export const cases=[windowsPdpa,vmwareMigration,flashSale,serverlessStartup,insuranceDr]
export const caseById=Object.fromEntries(cases.map(c=>[c.id,c]))
