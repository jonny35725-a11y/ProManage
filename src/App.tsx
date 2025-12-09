import React, { useState } from 'react';
import { ArrowLeft, FolderOpen, Calendar, Shield, UserX } from 'lucide-react';
import { useAuth } from './hooks/useAuth';
import { useProjects } from './hooks/useProjects';
import { useProjectSharing } from './hooks/useProjectSharing';
import { useAccessControl } from './hooks/useAccessControl';
import { useMasterUser } from './hooks/useMasterUser';
import { useDocuments } from './hooks/useDocuments';
import { supabase } from './lib/supabase';
import { AuthForm } from './components/Auth/AuthForm';
import { AccessRequestForm } from './components/Auth/AccessRequestForm';
import { AcceptInvitation } from './components/Auth/AcceptInvitation';
import { Header } from './components/Layout/Header';
import { Breadcrumbs } from './components/Layout/Breadcrumbs';
import { Dashboard } from './components/Dashboard/Dashboard';
import { ProjectsOverview } from './components/Projects/ProjectsOverview';
import { ProjectList } from './components/Projects/ProjectList';
import { ProjectDetail } from './components/Projects/ProjectDetail';
import { DocumentFolder } from './components/Projects/DocumentFolder';
import { CreateProjectModal } from './components/Projects/CreateProjectModal';
import { AnsatteOverview } from './components/Ansatte/AnsatteOverview';
import { AnsatteFolder } from './components/Ansatte/AnsatteFolder';
import { AbsenceFolder } from './components/Ansatte/AbsenceFolder';
import { OversiktBilFolder } from './components/Ansatte/OversiktBilFolder';
import { CreateEmployeeModal } from './components/Ansatte/CreateEmployeeModal';
import { MedarbeidersamtaleTemplate } from './components/Ansatte/MedarbeidersamtaleTemplate';
import { FremdriftPlan } from './components/Fremdrift/FremdriftPlan';
import { FeriePlan } from './components/Ferie/FeriePlan';
import { HMSOverview } from './components/HMS/HMSOverview';
import { SJATemplate } from './components/HMS/SJATemplate';
import { ROSTemplate } from './components/HMS/ROSTemplate';
import { AvvikTemplate } from './components/HMS/AvvikTemplate';
import { HMSMeetingTemplate } from './components/HMS/HMSMeetingTemplate';
import { HMSTrainingTemplate } from './components/HMS/HMSTrainingTemplate';
import { VerneutstyrOverview } from './components/HMS/VerneutstyrOverview';
import { VerktoyOverview } from './components/HMS/VerktoyOverview';
import { EmergencyProcedures } from './components/HMS/EmergencyProcedures';
import { FolderCard } from './components/Dashboard/FolderCard';
import { BudsjettOverview } from './components/Budsjett/BudsjettOverview';
import { LikviditetsbudsjettOverview } from './components/Budsjett/LikviditetsbudsjettOverview';
import { Project } from './types';

function App() {
  const { user, loading } = useAuth();
  const { isMasterUser } = useMasterUser();
  const { userAccess, isBlocked, hasAccess, accessRequests, loading: accessLoading } = useAccessControl();
  const { signOut } = useAuth();
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isProjectOwner, setIsProjectOwner] = useState(true);
  const [selectedFolder, setSelectedFolder] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCreateEmployeeModal, setShowCreateEmployeeModal] = useState(false);
  const [selectedEmployeeFolder, setSelectedEmployeeFolder] = useState<string>('');
  const [showMedarbeidersamtale, setShowMedarbeidersamtale] = useState(false);

  const isInvitationFlow = React.useMemo(() => {
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const type = hashParams.get('type');
    return type === 'invite';
  }, []);

  // Reset to dashboard
  React.useEffect(() => {
    setCurrentPath([]);
    setSelectedProject(null);
    setSelectedFolder('');
    setSelectedEmployeeFolder('');
    setShowMedarbeidersamtale(false);
  }, []);

  const [documents, setDocuments] = useState<any[]>([]);
  const [folderCounts, setFolderCounts] = useState<Record<string, number>>({});
  const { createProject } = useProjects();
  const { uploadFiles, getDocuments, deleteDocument, downloadDocument, getDocumentUrl, getDocumentCount } = useDocuments();

  const loadDocuments = React.useCallback(async () => {
    const folderName = selectedFolder || selectedEmployeeFolder;
    if (folderName) {
      const projectId = selectedProject ? selectedProject.id : null;
      const docs = await getDocuments(projectId, folderName);
      setDocuments(docs);
    }
  }, [selectedProject, selectedFolder, selectedEmployeeFolder, getDocuments]);

  React.useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const loadFolderCounts = React.useCallback(async () => {
    if (currentPath[0] === 'ansatte' && currentPath[1]) {
      const folders = ['Arbeids Kontrakt', 'Bil Kontrakt', 'Timelister', 'Oversikt Bil', 'Fravær'];
      const counts: Record<string, number> = {};

      for (const folder of folders) {
        const count = await getDocumentCount(null, folder);
        counts[folder] = count;
      }

      setFolderCounts(counts);
    }
  }, [currentPath, getDocumentCount]);

  React.useEffect(() => {
    loadFolderCounts();
  }, [loadFolderCounts]);

  const handleUpload = async (files: FileList) => {
    const folderName = selectedFolder || selectedEmployeeFolder;
    if (!folderName) return;

    try {
      const projectId = selectedProject ? selectedProject.id : null;
      await uploadFiles(files, projectId, folderName);
      await loadDocuments();
      await loadFolderCounts();
    } catch (error: any) {
      console.error('Error uploading files:', error);
      const errorMessage = error?.message || error?.error?.message || 'Ukjent feil';
      alert(`Feil ved opplasting av filer: ${errorMessage}`);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    try {
      await deleteDocument(documentId);
      await loadDocuments();
      await loadFolderCounts();
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Feil ved sletting av dokument. Prøv igjen.');
    }
  };

  const handleDownloadDocument = async (storagePath: string, fileName: string) => {
    try {
      await downloadDocument(storagePath, fileName);
    } catch (error) {
      console.error('Error downloading document:', error);
      alert('Feil ved nedlasting av dokument. Prøv igjen.');
    }
  };

  const handleCreateProject = async (projectData: any) => {
    try {
      await createProject(projectData, '', 'til_prising');
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  if (isInvitationFlow) {
    return <AcceptInvitation />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  if (accessLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (isBlocked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <UserX className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Tilgang blokkert</h1>
          <p className="text-gray-600 mb-6">
            Din tilgang til systemet har blitt blokkert av administrator.
          </p>
          <button
            onClick={() => signOut()}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Logg ut
          </button>
        </div>
      </div>
    );
  }

  // Check if user has any permissions set up (but skip this check for master users)
  if (!isMasterUser && userAccess.length === 0 && !accessLoading) {
    // Check if user has pending access requests - if so, don't show request form again
    const hasPendingRequest = accessRequests.some(request =>
      request.user_id === user.id && request.status === 'pending'
    );

    if (hasPendingRequest) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
            <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
              <Shield className="w-8 h-8 text-yellow-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Venter på godkjenning</h1>
            <p className="text-gray-600 mb-6">
              Din forespørsel om tilgang venter på godkjenning fra master bruker.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => signOut()}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Logg ut
              </button>
              <button
                onClick={() => window.location.reload()}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Oppdater
              </button>
            </div>
          </div>
        </div>
      );
    }

    return <AccessRequestForm />;
  }

  const navigate = (path: string) => {
    // Check access before navigating
    if (!hasAccess(path.split('/')[0]) && !isMasterUser) {
      alert('Du har ikke tilgang til denne delen av systemet');
      return;
    }

    const pathParts = path.split('/');
    setCurrentPath(pathParts);
    setSelectedProject(null);

    if (pathParts[0] === 'hms' && pathParts[1]) {
      setSelectedFolder(`hms-${pathParts[1]}`);
    } else {
      setSelectedFolder('');
    }
  };

  const handleProjectClick = (project: Project) => {
    setSelectedProject(project);
    setIsProjectOwner(project.user_id === user?.id);
  };

  const handleFolderClick = (folderName: string) => {
    setSelectedFolder(folderName);
  };

  const handleEmployeeFolderClick = (folderName: string) => {
    setSelectedEmployeeFolder(folderName);
  };

  const handleCreateEmployee = async (employeeData: any) => {
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) {
        throw new Error('Not authenticated');
      }

      const { data: userData } = await supabase
        .from('users')
        .select('company_id')
        .eq('id', currentUser.id)
        .single();

      if (!userData?.company_id) {
        throw new Error('No company associated with user');
      }

      const { error } = await supabase
        .from('employees')
        .insert([{
          company_id: userData.company_id,
          name: employeeData.name,
          email: employeeData.email,
          phone: employeeData.phone,
          address: employeeData.address,
          emergency_phone: employeeData.emergencyPhone,
          positions: employeeData.positions,
          created_by: currentUser.id
        }]);

      if (error) {
        throw error;
      }

      setShowCreateEmployeeModal(false);
    } catch (error) {
      console.error('Error creating employee:', error);
      alert('Kunne ikke opprette ansatt. Vennligst prøv igjen.');
    }
  };

  const handleDeleteEmployee = async (employeeId: string) => {
    try {
      // TODO: Implement employee deletion
      console.log('Deleting employee:', employeeId);
    } catch (error) {
      console.error('Error deleting employee:', error);
    }
  };
  const getBreadcrumbs = () => {
    const breadcrumbs = [];
    
    if (currentPath.length === 0) {
      return [{ label: 'Dashboard' }];
    }

    breadcrumbs.push({
      label: 'Dashboard',
      onClick: () => {
        setCurrentPath([]);
        setSelectedProject(null);
        setSelectedFolder('');
      }
    });

    if (currentPath[0] === 'prosjekter') {
      breadcrumbs.push({
        label: 'Prosjekter',
        onClick: currentPath.length > 1 ? () => navigate('prosjekter') : undefined
      });

      if (currentPath[1]) {
        const statusLabels: { [key: string]: string } = {
          'aktive': 'Aktive prosjekter',
          'pabegynt': 'Påbegynt',
          'ny-pristilbud': 'Ny pristilbud',
          'ventende': 'Ventende prosjekter',
          'ferdigstilte': 'Ferdigstilte prosjekter'
        };

        breadcrumbs.push({
          label: statusLabels[currentPath[1]] || currentPath[1],
          onClick: selectedProject ? () => setSelectedProject(null) : undefined
        });

        if (selectedProject) {
          breadcrumbs.push({
            label: selectedProject.name,
            onClick: selectedFolder ? () => setSelectedFolder('') : undefined
          });

          if (selectedFolder) {
            breadcrumbs.push({ label: selectedFolder });
          }
        }
      }
    } else if (currentPath[0] === 'ansatte') {
      breadcrumbs.push({
        label: 'Ansatte',
        onClick: currentPath.length > 1 ? () => navigate('ansatte') : undefined
      });

      if (currentPath[1]) {
        breadcrumbs.push({
          label: currentPath[1],
          onClick: selectedEmployeeFolder ? () => setSelectedEmployeeFolder('') : undefined
        });

        if (selectedEmployeeFolder) {
          breadcrumbs.push({ label: selectedEmployeeFolder });
        }
      }
    } else {
      breadcrumbs.push({ label: currentPath[0] });
    }

    return breadcrumbs;
  };

  const renderContent = () => {
    // Medarbeidersamtale template view
    if (currentPath[0] === 'ansatte' && currentPath[1] && showMedarbeidersamtale) {
      return (
        <MedarbeidersamtaleTemplate
          employeeName={currentPath[1]}
          onBack={() => setShowMedarbeidersamtale(false)}
        />
      );
    }

    // Employee folder view
    if (currentPath[0] === 'ansatte' && currentPath[1] && selectedEmployeeFolder) {
      if (selectedEmployeeFolder === 'Fravær') {
        return (
          <AbsenceFolder
            employeeName={currentPath[1]}
            onBack={() => setSelectedEmployeeFolder('')}
          />
        );
      }

      if (selectedEmployeeFolder === 'Oversikt Bil') {
        return (
          <OversiktBilFolder
            employeeName={currentPath[1]}
            onBack={() => setSelectedEmployeeFolder('')}
          />
        );
      }

      return (
        <AnsatteFolder
          folderName={selectedEmployeeFolder}
          employeeName={currentPath[1]}
          documents={documents}
          onUpload={handleUpload}
          onDelete={handleDeleteDocument}
          onDownload={handleDownloadDocument}
          onGetUrl={getDocumentUrl}
          onBack={() => setSelectedEmployeeFolder('')}
        />
      );
    }

    // Employee detail view
    if (currentPath[0] === 'ansatte' && currentPath[1]) {
      return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{currentPath[1]}</h2>
              <p className="text-gray-600">Ansatt dokumenter</p>
            </div>
            
            <button
              onClick={() => navigate('ansatte')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Tilbake</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['Arbeids Kontrakt', 'Bil Kontrakt'].map((folder) => (
              <FolderCard
                key={folder}
                title={folder}
                icon={FolderOpen}
                count={folderCounts[folder] || 0}
                onClick={() => handleEmployeeFolderClick(folder)}
              />
            ))}
            <FolderCard
              key="Timelister"
              title="Timelister"
              icon={FolderOpen}
              count={folderCounts['Timelister'] || 0}
              onClick={() => handleEmployeeFolderClick('Timelister')}
            />
            <FolderCard
              key="Oversikt Bil"
              title="Oversikt Bil"
              icon={FolderOpen}
              count={folderCounts['Oversikt Bil'] || 0}
              onClick={() => handleEmployeeFolderClick('Oversikt Bil')}
            />
            <FolderCard
              key="Fravær"
              title="Fravær"
              icon={Calendar}
              count={folderCounts['Fravær'] || 0}
              onClick={() => handleEmployeeFolderClick('Fravær')}
            />
            <FolderCard
              key="Medarbeider Samtale"
              title="Medarbeider Samtale"
              icon={FolderOpen}
              count={1}
              onClick={() => setShowMedarbeidersamtale(true)}
            />
          </div>
        </div>
      );
    }

    // Ansatte overview
    if (currentPath[0] === 'ansatte') {
      if (!hasAccess('ansatte') && !isMasterUser) {
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center py-12">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ingen tilgang</h2>
              <p className="text-gray-600">Du har ikke tilgang til ansatte-delen</p>
            </div>
          </div>
        );
      }
      
      return (
        <AnsatteOverview 
          onNavigate={navigate}
          onBack={() => setCurrentPath([])}
          onCreateEmployee={() => setShowCreateEmployeeModal(true)}
          onDeleteEmployee={handleDeleteEmployee}
        />
      );
    }

    // Document folder view
    if (selectedProject && selectedFolder) {
      return (
        <DocumentFolder
          folderName={selectedFolder}
          projectName={selectedProject.name}
          documents={documents}
          onUpload={handleUpload}
          onDelete={handleDeleteDocument}
          onDownload={handleDownloadDocument}
          getDocumentUrl={getDocumentUrl}
          onBack={() => setSelectedFolder('')}
        />
      );
    }

    // Project detail view
    if (selectedProject) {
      return (
        <ProjectDetail
          project={selectedProject}
          onFolderClick={handleFolderClick}
          onBack={() => setSelectedProject(null)}
          isOwner={isProjectOwner}
        />
      );
    }

    // Project list views
    if (currentPath[0] === 'prosjekter' && currentPath[1]) {
      const statusMap: { [key: string]: string } = {
        'aktive': 'aktive',
        'pabegynt': 'pabegynt',
        'ny-pristilbud': 'til_prising',
        'ventende': 'ventende',
        'ferdigstilte': 'ferdigstilte'
      };

      const titleMap: { [key: string]: string } = {
        'aktive': 'Aktive prosjekter',
        'pabegynt': 'Påbegynte prosjekter',
        'ny-pristilbud': 'Ny pristilbud',
        'ferdigstilte': 'Ferdigstilte prosjekter'
      };

      const status = statusMap[currentPath[1]];
      const title = titleMap[currentPath[1]];

      if (!status) {
        return <div>Ukjent prosjektstatus</div>;
      }

      return (
        <ProjectList
          status={status}
          title={title}
          onProjectClick={handleProjectClick}
          onBack={() => navigate('prosjekter')}
          showActions={currentPath[1] !== 'ferdigstilte'}
          actionType={
            currentPath[1] === 'aktive' ? 'start' :
            currentPath[1] === 'pabegynt' ? 'complete' :
            currentPath[1] === 'ny-pristilbud' ? 'pricing' : undefined
          }
          showDelete={currentPath[1] === 'ferdigstilte'}
        />
      );
    }

    // Projects overview
    if (currentPath[0] === 'prosjekter') {
      if (!hasAccess('prosjekter') && !isMasterUser) {
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center py-12">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ingen tilgang</h2>
              <p className="text-gray-600">Du har ikke tilgang til prosjekt-delen</p>
            </div>
          </div>
        );
      }
      
      return (
        <ProjectsOverview 
          onNavigate={navigate} 
          onBack={() => setCurrentPath([])}
          onCreateProject={() => setShowCreateModal(true)}
        />
      );
    }

    // Fremdriftsplan view
    if (currentPath[0] === 'fremdrift') {
      if (!hasAccess('fremdrift') && !isMasterUser) {
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center py-12">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ingen tilgang</h2>
              <p className="text-gray-600">Du har ikke tilgang til fremdriftsplan-delen</p>
            </div>
          </div>
        );
      }
      
      return <FremdriftPlan onBack={() => setCurrentPath([])} />;
    }
    
    // Ferieplan view
    if (currentPath[0] === 'ferie') {
      if (!hasAccess('ferie') && !isMasterUser) {
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center py-12">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ingen tilgang</h2>
              <p className="text-gray-600">Du har ikke tilgang til ferieplan-delen</p>
            </div>
          </div>
        );
      }
      
      return <FeriePlan onBack={() => setCurrentPath([])} />;
    }

    // HMS views
    if (currentPath[0] === 'hms') {
      if (!hasAccess('hms') && !isMasterUser) {
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center py-12">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ingen tilgang</h2>
              <p className="text-gray-600">Du har ikke tilgang til HMS-delen</p>
            </div>
          </div>
        );
      }
      
      if (currentPath[1] === 'sja') {
        return <SJATemplate onBack={() => navigate('hms')} />;
      }
      
      if (currentPath[1] === 'risikovurderinger') {
        return <ROSTemplate onBack={() => navigate('hms')} />;
      }
      
      if (currentPath[1] === 'avvik') {
        return <AvvikTemplate onBack={() => navigate('hms')} />;
      }
      
      if (currentPath[1] === 'moter') {
        return <HMSMeetingTemplate onBack={() => navigate('hms')} />;
      }
      
      if (currentPath[1] === 'opplaring') {
        return <HMSTrainingTemplate onBack={() => navigate('hms')} />;
      }

      if (currentPath[1] === 'verneutstyr') {
        return <VerneutstyrOverview onBack={() => navigate('hms')} />;
      }

      if (currentPath[1] === 'verktoy') {
        return <VerktoyOverview onBack={() => navigate('hms')} />;
      }

      if (currentPath[1] === 'beredskap') {
        return <EmergencyProcedures onBack={() => navigate('hms')} />;
      }

      if (currentPath[1]) {
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center py-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {currentPath[1].charAt(0).toUpperCase() + currentPath[1].slice(1)}
              </h2>
              <p className="text-gray-600">Denne HMS-seksjonen er under utvikling</p>
              <button
                onClick={() => navigate('hms')}
                className="mt-4 text-blue-600 hover:text-blue-700"
              >
                Tilbake til HMS oversikt
              </button>
            </div>
          </div>
        );
      }
      
      return <HMSOverview onNavigate={navigate} onBack={() => setCurrentPath([])} />;
    }

    // Other main sections (placeholder)
    if (currentPath[0]) {
      if (currentPath[0] === 'budsjett') {
        if (!hasAccess('budsjett') && !isMasterUser) {
          return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="text-center py-12">
                <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Ingen tilgang</h2>
                <p className="text-gray-600">Du har ikke tilgang til budsjett-delen</p>
              </div>
            </div>
          );
        }

        return <BudsjettOverview onBack={() => setCurrentPath([])} />;
      }

      if (currentPath[0] === 'likviditetsbudsjett') {
        if (!hasAccess('likviditetsbudsjett') && !isMasterUser) {
          return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="text-center py-12">
                <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Ingen tilgang</h2>
                <p className="text-gray-600">Du har ikke tilgang til likviditetsbudsjettet</p>
              </div>
            </div>
          );
        }

        return <LikviditetsbudsjettOverview onBack={() => setCurrentPath([])} />;
      }
      
      return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {currentPath[0].charAt(0).toUpperCase() + currentPath[0].slice(1)}
            </h2>
            <p className="text-gray-600">
              Denne seksjonen er under utvikling
            </p>
            <button
              onClick={() => setCurrentPath([])}
              className="mt-4 text-blue-600 hover:text-blue-700"
            >
              Tilbake til Dashboard
            </button>
          </div>
        </div>
      );
    }

    // Dashboard
    return <Dashboard onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs items={getBreadcrumbs()} />
        </div>
        {renderContent()}
      </main>
      
      {showCreateModal && (
        <CreateProjectModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateProject}
        />
      )}
      
      {showCreateEmployeeModal && (
        <CreateEmployeeModal
          onClose={() => setShowCreateEmployeeModal(false)}
          onSubmit={handleCreateEmployee}
        />
      )}
    </div>
  );
}

export default App;