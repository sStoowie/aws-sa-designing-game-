import type { CaseSpec,Mode } from '../types'
import { windowsPdpa } from './windows-pdpa'
import { vmwareMigration } from './vmware-migration'
import { flashSale } from './flash-sale'
import { serverlessStartup } from './serverless-startup'
import { insuranceDr } from './insurance-dr'
import { hybridFirstCall } from './hybrid-first-call'
import { hybridWebErp } from './hybrid-web-erp'
import { adFilesHybrid } from './ad-files-hybrid'
import { networkHub } from './network-hub'
import { dataLakeModernization } from './data-lake-modernization'
import { containerPlatform } from './container-platform'
import { landingZoneGovernance } from './landing-zone-governance'
import { ransomwareRecovery } from './ransomware-recovery'
import { factoryIotHybrid } from './factory-iot-hybrid'
import { healthcarePdpa } from './healthcare-pdpa'
import { partnerApiB2b } from './partner-api-b2b'
import { mediaProcessing } from './media-processing'
import { basicWebDb } from './basic-web-db'
import { staticSiteBasic } from './static-site-basic'
import { databaseSeparationBasic } from './database-separation-basic'
import { dockerEc2Rds } from './docker-ec2-rds'

const rawCases:CaseSpec[]=[
 basicWebDb,staticSiteBasic,databaseSeparationBasic,
 flashSale,serverlessStartup,partnerApiB2b,mediaProcessing,containerPlatform,dockerEc2Rds,
 windowsPdpa,vmwareMigration,hybridWebErp,adFilesHybrid,dataLakeModernization,insuranceDr,
 hybridFirstCall,networkHub,landingZoneGovernance,ransomwareRecovery,factoryIotHybrid,healthcarePdpa,
]
const level:Record<string,Exclude<Mode,'tutorial'>>={
 'basic-web-db':'easy','static-site-basic':'easy','database-separation-basic':'easy',
 'flash-sale':'medium','serverless-startup':'medium','partner-api-b2b':'medium','media-processing':'medium','container-platform':'medium','docker-ec2-rds':'medium',
 'windows-pdpa':'hard','vmware-migration':'hard','hybrid-web-erp':'hard','ad-files-hybrid':'hard','data-lake-modernization':'hard','insurance-dr':'hard',
 'hybrid-first-call':'extreme','network-hub':'extreme','landing-zone-governance':'extreme','ransomware-recovery':'extreme','factory-iot-hybrid':'extreme','healthcare-pdpa':'extreme',
}
const placement:Record<string,CaseSpec['placementProfile']>={
 'basic-web-db':'internet-alb-private-app','database-separation-basic':'public-ec2-private-db','docker-ec2-rds':'internet-alb-private-app',
 'flash-sale':'internet-alb-private-app','container-platform':'internet-alb-private-app','windows-pdpa':'internet-alb-private-app','hybrid-web-erp':'internet-alb-private-app','insurance-dr':'internet-alb-private-app','healthcare-pdpa':'private-workloads',
 'vmware-migration':'private-workloads','ad-files-hybrid':'private-workloads','hybrid-first-call':'private-workloads','ransomware-recovery':'private-workloads',
}
const networkServices=new Set(['alb','nlb','ec2','ecs','eks','rds','aurora','elasticache','nat','igw','vpn','directConnect','transitGateway'])
export const cases:CaseSpec[]=rawCases.map(item=>({...item,difficulty:item.difficulty??level[item.id],placementProfile:item.placementProfile??placement[item.id]??'none',modelLayout:item.id==='insurance-dr'?'multi-region':item.id==='network-hub'?'hub':item.modelLayout??(item.modelServices.includes('onprem')?'hybrid':item.modelServices.some(id=>networkServices.has(id))?'network':'none')}))
export const caseById=Object.fromEntries(cases.map(c=>[c.id,c]))
