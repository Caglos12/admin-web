import { Mail, ShieldCheck } from "lucide-react";
import { DetailList } from "@/shared/components/DetailList";
import { EntityStatus } from "@/shared/components/EntityStatus";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatusBadge, ToneBadge } from "@/shared/components/StatusBadge";
import { formatDateTime, initials } from "@/shared/lib/format";
import { Card, CardContent } from "@/shared/ui/card";
import { useProfile } from "../application/profile.queries";
import { PasswordForm } from "./PasswordForm";
import { ProfileForm } from "./ProfileForm";

export function ProfilePage() {
  const query = useProfile();

  return (
    <EntityStatus query={query} backTo="/">
      {(profile) => (
        <>
          <PageHeader
            title="Mi perfil"
            description="Consulta tu cuenta, actualiza tus datos y cambia tu contraseña."
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="overflow-hidden lg:row-span-2">
              <div
                className="h-20 bg-gradient-to-r from-primary via-chart-6 to-chart-5"
                aria-hidden
              />
              <CardContent className="-mt-10 flex flex-col items-center gap-2 text-center">
                <span className="grid size-20 place-items-center rounded-full border-4 border-card bg-primary text-2xl font-semibold text-primary-foreground">
                  {initials(profile.name)}
                </span>
                <p className="text-lg font-semibold">{profile.name}</p>
                <p className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Mail className="size-3.5" /> {profile.email}
                </p>
                <div className="flex flex-wrap justify-center gap-1">
                  <StatusBadge active={profile.is_active} />
                  {profile.role && (
                    <ToneBadge tone="primary">
                      {profile.role.display_name}
                    </ToneBadge>
                  )}
                </div>
                <div className="mt-4 w-full text-left">
                  <DetailList
                    items={[
                      {
                        label: "Último acceso",
                        value: formatDateTime(profile.last_login_at),
                        wide: true,
                      },
                      {
                        label: "Miembro desde",
                        value: formatDateTime(profile.created_at),
                        wide: true,
                      },
                      {
                        label: "Permisos",
                        value: profile.is_super_admin ? (
                          <span className="flex items-center gap-1 text-success">
                            <ShieldCheck className="size-4" /> Acceso total
                          </span>
                        ) : (
                          `${profile.permissions?.length ?? 0} permisos efectivos`
                        ),
                        wide: true,
                      },
                    ]}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col gap-6 lg:col-span-2">
              <ProfileForm profile={profile} />
              <PasswordForm />
            </div>
          </div>
        </>
      )}
    </EntityStatus>
  );
}
