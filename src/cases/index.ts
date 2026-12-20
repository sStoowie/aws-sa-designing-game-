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

export const cases=[
 hybridFirstCall,hybridWebErp,adFilesHybrid,networkHub,
 windowsPdpa,vmwareMigration,flashSale,serverlessStartup,insuranceDr,
 dataLakeModernization,containerPlatform,landingZoneGovernance,
 ransomwareRecovery,factoryIotHybrid,healthcarePdpa,partnerApiB2b,mediaProcessing,
]
export const caseById=Object.fromEntries(cases.map(c=>[c.id,c]))
