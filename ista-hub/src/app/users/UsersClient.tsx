"use client";

import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Profile } from "@/services/profilesService";
import { useUsers } from "./use-users";
import { UserTable } from "./user-table";

interface UsersClientProps {
  initialData: {
    data: Profile[];
    count: number;
    totalPages: number;
  };
}

export default function UsersClient({ initialData }: UsersClientProps) {
  const {
    profiles, totalPages, totalCount, page, setPage, loading,
    search, setSearch, roleFilter, setRoleFilter,
    centerFilter, setCenterFilter, specializationFilter, setSpecializationFilter,
    currentProfile, confirmOpen, setConfirmOpen,
    actionLoading, currentAction,
    handleSearchSubmit, triggerAction, executeAction, getActionDetails,
  } = useUsers(initialData);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestion des Utilisateurs"
        description="Supervisez les rôles, les statuts d'activité et la suppression des comptes de la plateforme."
        actions={
          <Badge className="bg-sky-500/10 text-sky-600 border border-sky-400/20 px-3 py-1 font-bold text-xs">
            {totalCount} Comptes
          </Badge>
        }
      />

      <UserTable
        profiles={profiles}
        totalPages={totalPages}
        totalCount={totalCount}
        page={page}
        setPage={setPage}
        loading={loading}
        search={search}
        setSearch={setSearch}
        roleFilter={roleFilter}
        setRoleFilter={setRoleFilter}
        centerFilter={centerFilter}
        setCenterFilter={setCenterFilter}
        specializationFilter={specializationFilter}
        setSpecializationFilter={setSpecializationFilter}
        currentProfile={currentProfile}
        onSearch={handleSearchSubmit}
        onTriggerAction={triggerAction}
        confirmOpen={confirmOpen}
        setConfirmOpen={setConfirmOpen}
        actionDetails={getActionDetails()}
        currentAction={currentAction}
        actionLoading={actionLoading}
        onExecuteAction={executeAction}
      />
    </div>
  );
}
