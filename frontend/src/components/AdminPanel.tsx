import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminPanel() {
  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-6 text-2xl font-bold text-foreground">Admin Panel</h1>
        <Card>
          <CardHeader>
            <CardTitle>Admin Features</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Category, tag, and relationship type management features are not yet implemented in the backend.
              These features will be available in a future update.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
