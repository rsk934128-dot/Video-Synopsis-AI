import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UrlBlocker } from "@/components/admin/url-blocker";
import { UserManagement } from "@/components/admin/user-management";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export default function AdminPage() {
  return (
    <DashboardLayout>
      <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
        <div className="flex items-center">
          <h1 className="font-headline text-lg font-semibold md:text-2xl">
            Admin Panel
          </h1>
        </div>
        <main className="flex flex-1 flex-col gap-4">
          <Tabs defaultValue="users" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="users">User Management</TabsTrigger>
              <TabsTrigger value="urls">URL Blocker</TabsTrigger>
            </TabsList>
            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>
                    View and manage user accounts. This is a placeholder and not functional.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <UserManagement />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="urls">
              <Card>
                <CardHeader>
                  <CardTitle>URL Blocker</CardTitle>
                  <CardDescription>
                    Block specific YouTube URLs from being summarized. This is a placeholder and not functional.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <UrlBlocker />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </DashboardLayout>
  );
}
