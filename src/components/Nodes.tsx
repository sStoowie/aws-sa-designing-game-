import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react'
import { AlertTriangle } from 'lucide-react'
import type { DesignNode } from '../types'
import { iconMap } from '../data/iconMap'
import { serviceById } from '../data/services'

const groupIcons: Record<string, string> = {
  cloud: '/aws-icons/groups/AWS-Cloud_32.svg',
  region: '/aws-icons/groups/Region_32.svg',
  vpc: '/aws-icons/groups/Virtual-private-cloud-VPC_32.svg',
  publicSubnet: '/aws-icons/groups/Public-subnet_32.svg',
  privateSubnet: '/aws-icons/groups/Private-subnet_32.svg',
  asg: '/aws-icons/groups/Auto-Scaling-group_32.svg',
  onprem: '/aws-icons/groups/Corporate-data-center_32.svg',
}

export function ServiceNode({ data }: NodeProps<DesignNode>) {
  const def = serviceById[data.serviceId]
  const icon = iconMap[data.serviceId]
  const isActor = def?.category === 'Actors'

  return <div className={`service-node aws-service-node ${isActor ? 'actor-node' : ''}`}>
    <Handle type="target" position={Position.Top} id="t-top" className="flow-handle !bg-sky-500"/>
    <Handle type="source" position={Position.Right} id="s-right" className="flow-handle !bg-orange-500"/>
    <Handle type="source" position={Position.Bottom} id="s-bottom" className="flow-handle !bg-orange-500"/>
    <Handle type="target" position={Position.Left} id="t-left" className="flow-handle !bg-sky-500"/>

    <div className={`node-icon-wrap ${isActor ? 'actor-icon-wrap' : ''}`}>
      {icon
        ? <img src={icon} alt="" className="node-official-icon" draggable={false}/>
        : <span className="node-fallback">{def?.short ?? data.serviceId.slice(0, 4).toUpperCase()}</span>}
      {data.warning && <span title={data.warning} className="absolute -right-2 -top-2 rounded-full bg-amber-400 p-1 text-slate-900 shadow"><AlertTriangle size={12}/></span>}
    </div>
    <div className="node-label" title={data.label}>{data.label}</div>
    {data.cidr && <div className="node-cidr">{data.cidr}</div>}
  </div>
}

export function GroupNode({ data, selected }: NodeProps<DesignNode>) {
  const icon = groupIcons[data.serviceId]
  return <div className={`h-full w-full rounded-md group-${data.serviceId}`}>
    <NodeResizer isVisible={selected} minWidth={180} minHeight={100}/>
    <Handle type="target" position={Position.Top} id="group-t-top" className="group-flow-handle !bg-sky-500"/>
    <Handle type="source" position={Position.Right} id="group-s-right" className="group-flow-handle !bg-orange-500"/>
    <Handle type="source" position={Position.Bottom} id="group-s-bottom" className="group-flow-handle !bg-orange-500"/>
    <Handle type="target" position={Position.Left} id="group-t-left" className="group-flow-handle !bg-sky-500"/>
    <div className="group-title pointer-events-none">
      {icon && <img src={icon} className="h-5 w-5" alt=""/>}
      <span>{data.label}{data.cidr ? ` · ${data.cidr}` : ''}</span>
      {data.warning && <span title={data.warning} className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] text-black">!</span>}
    </div>
  </div>
}

export const nodeTypes = { serviceNode: ServiceNode, groupNode: GroupNode }
