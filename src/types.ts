import type { Edge, Node } from '@xyflow/react'

export type Mode = 'tutorial'|'easy'|'medium'|'hard'|'extreme'
export type Severity = 'Critical'|'Major'|'Minor'
export type ServiceCategory = 'Actors'|'Networking & Edge'|'Compute'|'Containers'|'Database'|'Storage'|'Security & Identity'|'Migration & Transfer'|'Integration'|'Analytics'|'AI/ML'|'Monitoring & Management'|'Cost'|'Groups'
export type ServiceDef = { id:string; name:string; short:string; category:ServiceCategory; tip:string; kind?:'service'|'actor'|'group'; global?:boolean }
export type NodeData = { serviceId:string; label:string; icon?:string; kind?:string; cidr?:string; warning?:string; properties:Record<string, unknown>; [key:string]:unknown }
export type DesignNode = Node<NodeData>
export type DesignEdge = Edge<{ step?:number; style?:'request'|'replication'|'management'; [key:string]:unknown }>
export type RequiredService = { service:string; points:number; reason:string; minDifficulty?:Mode; minCount?:number }
export type AnyOfRule = { services:string[]; points:number; reason:string }
export type PenaltyRule = { service:string; penalty:number; reason:string }
export type EdgeRule = { from:string; to:string; points:number; allowVia?:string[]; reason:string }
export type PropertyRule = { service:string; key:string; value:unknown; points:number; reason:string }
export type CaseRules = { requiredServices:RequiredService[]; anyOf:AnyOfRule[]; forbidden:PenaltyRule[]; requiredEdges:EdgeRule[]; propertyRules:PropertyRule[]; mustHaves:string[]; justified:string[] }
export type CaseSpec = { id:string; tag:string; title:string; time:string; difficulty?:Exclude<Mode,'tutorial'>; modelLayout?:'none'|'network'|'hybrid'; persona:string; profile:string; pains:string[]; specs:string[]; unknowns:string[]; onPremCidr?:string; rules:CaseRules; modelServices:string[]; modelEdges:[string,string,string?][]; hints:string[]; twist:string[] }
export type FeedbackItem = { severity:Severity; title:string; why:string; fix:string; delta:number }
export type ScoreResult = { score:number; passed:boolean; badge?:string; feedback:FeedbackItem[]; earned:number; possible:number }
export type Attempt = { id:string; caseId:string; mode:Mode; score:number; seconds:number; date:string }
export type Lesson = { id:string; title:string; tag:string; time:string; services:string[]; steps:{service?:string; edge?:[string,string]; area?:string; instruction:string; why:string}[]; quiz:{question:string; choices:string[]; answer:number; explanation:string} }
