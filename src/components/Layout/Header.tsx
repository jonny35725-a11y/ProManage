import React from 'react';
import { Building, LogOut, Settings, Shield, FolderLock, Folders, Users, Menu, X, Wifi, WifiOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCompany } from '../../hooks/useCompany';
import { useMasterUser } from '../../hooks/useMasterUser';
import { useAccessControl } from '../../hooks/useAccessControl';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { CompanyModal } from '../Company/CompanyModal';
import { AccessControlModal } from '../Admin/AccessControlModal';
import { FolderPermissionsModal } from '../Admin/FolderPermissionsModal';
import { SubfolderPermissionsModal } from '../Admin/SubfolderPermissionsModal';
import { UserManagementModal } from '../Admin/UserManagementModal';

export function Header() {
  const { user, signOut } = useAuth();
  const { company, userProfile } = useCompany();
  const { isMasterUser } = useMasterUser();
  const { accessRequests } = useAccessControl();
  const isOnline = useOnlineStatus();
  const [showCompanyModal, setShowCompanyModal] = React.useState(false);
  const [showAccessControlModal, setShowAccessControlModal] = React.useState(false);
  const [showFolderPermissionsModal, setShowFolderPermissionsModal] = React.useState(false);
  const [showSubfolderPermissionsModal, setShowSubfolderPermissionsModal] = React.useState(false);
  const [showUserManagementModal, setShowUserManagementModal] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const pendingRequests = accessRequests.filter(r => r.status === 'pending').length;

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Building className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900">ProManage</h1>
                {company && (
                  <p className="text-xs text-gray-500 hidden sm:block">{company.name}</p>
                )}
              </div>
              <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs ${isOnline ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                {isOnline ? (
                  <>
                    <Wifi className="w-3 h-3" />
                    <span className="hidden sm:inline">Online</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3 h-3" />
                    <span className="hidden sm:inline">Offline</span>
                  </>
                )}
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-4">
              <div className="text-right">
                <span className="text-sm text-gray-700">{user?.email}</span>
                {isMasterUser && (
                  <p className="text-xs text-purple-600">Master bruker</p>
                )}
                {!company && (
                  <p className="text-xs text-orange-600">Ingen bedrift registrert</p>
                )}
                {company && userProfile?.role && (
                  <p className="text-xs text-gray-500 capitalize">{userProfile.role}</p>
                )}
              </div>

              {isMasterUser && (
                <div className="flex gap-2 border-l border-gray-300 pl-4">
                  <button
                    onClick={() => setShowUserManagementModal(true)}
                    className="flex flex-col items-center justify-center text-gray-600 hover:text-blue-600 transition-colors px-3 py-2 rounded-lg hover:bg-blue-50 min-w-[70px]"
                    title="Administrer brukere"
                  >
                    <Users className="w-5 h-5 mb-1" />
                    <span className="text-[11px] whitespace-nowrap">Brukere</span>
                  </button>

                  <button
                    onClick={() => setShowAccessControlModal(true)}
                    className="flex flex-col items-center justify-center text-gray-600 hover:text-purple-600 transition-colors px-3 py-2 rounded-lg hover:bg-purple-50 min-w-[70px]"
                    title="Administrer tilganger"
                  >
                    <div className="relative mb-1">
                      <Shield className="w-5 h-5" />
                      {pendingRequests > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                          {pendingRequests}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] whitespace-nowrap">Tilganger</span>
                  </button>

                  <button
                    onClick={() => setShowFolderPermissionsModal(true)}
                    className="flex flex-col items-center justify-center text-gray-600 hover:text-blue-600 transition-colors px-3 py-2 rounded-lg hover:bg-blue-50 min-w-[70px]"
                    title="Administrer mapper tillatelser"
                  >
                    <FolderLock className="w-5 h-5 mb-1" />
                    <span className="text-[11px] whitespace-nowrap">Mapper</span>
                  </button>

                  <button
                    onClick={() => setShowSubfolderPermissionsModal(true)}
                    className="flex flex-col items-center justify-center text-gray-600 hover:text-green-600 transition-colors px-3 py-2 rounded-lg hover:bg-green-50 min-w-[80px]"
                    title="Administrer undermappe tillatelser"
                  >
                    <Folders className="w-5 h-5 mb-1" />
                    <span className="text-[11px] whitespace-nowrap">Undermapper</span>
                  </button>
                </div>
              )}

              <button
                onClick={() => setShowCompanyModal(true)}
                className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors px-3 py-2 rounded-lg hover:bg-gray-50"
                title={company ? 'Administrer bedrift' : 'Legg til bedrift'}
              >
                <Settings className="w-4 h-4" />
                <span className="text-sm whitespace-nowrap">
                  {company ? 'Bedrift' : 'Legg til bedrift'}
                </span>
              </button>

              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors px-3 py-2 rounded-lg hover:bg-gray-50"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm">Logg ut</span>
              </button>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-gray-600 hover:text-gray-900"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-gray-200 py-4 space-y-2">
              <div className="mb-4 pb-4 border-b border-gray-200">
                <p className="text-sm text-gray-700 font-medium">{user?.email}</p>
                {isMasterUser && (
                  <p className="text-xs text-purple-600 mt-1">Master bruker</p>
                )}
                {!company && (
                  <p className="text-xs text-orange-600 mt-1">Ingen bedrift registrert</p>
                )}
                {company && userProfile?.role && (
                  <p className="text-xs text-gray-500 capitalize mt-1">{userProfile.role}</p>
                )}
              </div>

              {isMasterUser && (
                <>
                  <button
                    onClick={() => {
                      setShowUserManagementModal(true);
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 text-gray-700 hover:bg-gray-50 px-4 py-3 rounded-lg transition-colors"
                  >
                    <Users className="w-5 h-5" />
                    <span>Administrer brukere</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowAccessControlModal(true);
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 text-gray-700 hover:bg-gray-50 px-4 py-3 rounded-lg transition-colors"
                  >
                    <div className="relative">
                      <Shield className="w-5 h-5" />
                      {pendingRequests > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                          {pendingRequests}
                        </span>
                      )}
                    </div>
                    <span>Administrer tilganger</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowFolderPermissionsModal(true);
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 text-gray-700 hover:bg-gray-50 px-4 py-3 rounded-lg transition-colors"
                  >
                    <FolderLock className="w-5 h-5" />
                    <span>Administrer mapper</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowSubfolderPermissionsModal(true);
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 text-gray-700 hover:bg-gray-50 px-4 py-3 rounded-lg transition-colors"
                  >
                    <Folders className="w-5 h-5" />
                    <span>Administrer undermapper</span>
                  </button>
                </>
              )}

              <button
                onClick={() => {
                  setShowCompanyModal(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 text-gray-700 hover:bg-gray-50 px-4 py-3 rounded-lg transition-colors"
              >
                <Settings className="w-5 h-5" />
                <span>{company ? 'Administrer bedrift' : 'Legg til bedrift'}</span>
              </button>

              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 text-red-600 hover:bg-red-50 px-4 py-3 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Logg ut</span>
              </button>
            </div>
          )}
        </div>
      </header>
      
      {showCompanyModal && (
        <CompanyModal onClose={() => setShowCompanyModal(false)} />
      )}
      
      {showAccessControlModal && (
        <AccessControlModal onClose={() => setShowAccessControlModal(false)} />
      )}

      {showFolderPermissionsModal && (
        <FolderPermissionsModal
          isOpen={showFolderPermissionsModal}
          onClose={() => setShowFolderPermissionsModal(false)}
        />
      )}

      {showSubfolderPermissionsModal && (
        <SubfolderPermissionsModal
          isOpen={showSubfolderPermissionsModal}
          onClose={() => setShowSubfolderPermissionsModal(false)}
        />
      )}

      {showUserManagementModal && (
        <UserManagementModal onClose={() => setShowUserManagementModal(false)} />
      )}
    </>
  );
}