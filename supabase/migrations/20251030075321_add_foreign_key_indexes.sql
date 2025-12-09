/*
  # Add indexes for all foreign keys

  1. Performance Optimization
    - Add covering indexes for all foreign key columns
    - Improves query performance for joins and lookups
    - Prevents full table scans on foreign key queries

  2. Indexes Added
    - blocked_users: blocked_by, user_id
    - companies: owner_id
    - documents: project_id, user_id
    - folder_permissions: granted_by, user_id
    - project_shares: project_id, shared_by_user_id
    - projects: company_id, user_id
    - user_access_requests: reviewed_by, user_id
    - user_invitations: company_id, invited_by
    - user_permissions: granted_by, user_id
    - users: company_id, master_user_id
*/

-- Blocked users indexes
CREATE INDEX IF NOT EXISTS idx_blocked_users_blocked_by ON public.blocked_users(blocked_by);
CREATE INDEX IF NOT EXISTS idx_blocked_users_user_id ON public.blocked_users(user_id);

-- Companies indexes
CREATE INDEX IF NOT EXISTS idx_companies_owner_id ON public.companies(owner_id);

-- Documents indexes
CREATE INDEX IF NOT EXISTS idx_documents_project_id ON public.documents(project_id);
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON public.documents(user_id);

-- Folder permissions indexes
CREATE INDEX IF NOT EXISTS idx_folder_permissions_granted_by ON public.folder_permissions(granted_by);
CREATE INDEX IF NOT EXISTS idx_folder_permissions_user_id ON public.folder_permissions(user_id);

-- Project shares indexes
CREATE INDEX IF NOT EXISTS idx_project_shares_project_id ON public.project_shares(project_id);
CREATE INDEX IF NOT EXISTS idx_project_shares_shared_by ON public.project_shares(shared_by_user_id);

-- Projects indexes
CREATE INDEX IF NOT EXISTS idx_projects_company_id ON public.projects(company_id);
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);

-- User access requests indexes
CREATE INDEX IF NOT EXISTS idx_user_access_requests_reviewed_by ON public.user_access_requests(reviewed_by);
CREATE INDEX IF NOT EXISTS idx_user_access_requests_user_id ON public.user_access_requests(user_id);

-- User invitations indexes
CREATE INDEX IF NOT EXISTS idx_user_invitations_company_id ON public.user_invitations(company_id);
CREATE INDEX IF NOT EXISTS idx_user_invitations_invited_by ON public.user_invitations(invited_by);

-- User permissions indexes
CREATE INDEX IF NOT EXISTS idx_user_permissions_granted_by ON public.user_permissions(granted_by);
CREATE INDEX IF NOT EXISTS idx_user_permissions_user_id ON public.user_permissions(user_id);

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_company_id ON public.users(company_id);
CREATE INDEX IF NOT EXISTS idx_users_master_user_id ON public.users(master_user_id);