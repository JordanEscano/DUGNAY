import { Card, RequestTable, useAdmin } from './parts'

export default function ReviewPage() {
  const { waiting, search } = useAdmin()
  return <Card title="Requests awaiting review"><RequestTable rows={waiting.filter((r) => r.facility_name.toLowerCase().includes(search))} /></Card>
}
