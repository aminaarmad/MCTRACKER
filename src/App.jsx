import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "./Component/Navbar";
import Hero from "./Component/Hero";
import IntroSection from "./Component/IntroSection";
import FeaturedProjects from "./Component/FeaturedProjects";
import HowItWorks from "./Component/HowItWorks";
import DiscordLogin from "./Component/DiscordLogin";
import AccountPage from "./Component/AccountPage";
import Footer from "./Component/Footer";
import ProjectsPage from "./Component/ProjectsPage";
import ProjectCard from "./Component/ProjectCard";
import ExploreProjectModal from "./Component/ExploreProjectModal";
import ProjectFormPage from "./Component/ProjectFormPage";
import { getCurrentUser, logout } from "./api/mcid";
import { getRepos, repoToProject } from "./api/repos";

const PATH_TO_PAGE = {
  "/": "home",
  "/home": "home",
  "/projects": "projects",
  "/add-project": "add",
  "/edit-project": "edit",
  "/login": "login",
  "/account": "account",
};

const PAGE_TO_PATH = {
  home: "/",
  projects: "/projects",
  add: "/add-project",
  edit: "/edit-project",
  login: "/login",
  account: "/account",
};

const HASH_TO_PATH = {
  "#home": "/",
  "#projects": "/projects",
  "#add-project": "/add-project",
  "#edit-project": "/edit-project",
  "#login": "/login",
  "#account": "/account",
};

const LOGIN_RETURN_PATH_KEY = "mctracker_login_return_path";

function getPageFromLocation() {
  const hashPath = HASH_TO_PATH[window.location.hash];
  if (hashPath) {
    window.history.replaceState({}, "", hashPath);
    return PATH_TO_PAGE[hashPath] || "home";
  }
  return PATH_TO_PAGE[window.location.pathname] || "home";
}

function App() {
  const [page, setPage] = useState(getPageFromLocation);
  const [user, setUser] = useState(null);
  const [visitorPreview, setVisitorPreview] = useState(false);
  const [projects, setProjects] = useState([]);
  const [editingProject, setEditingProject] = useState(null);
  const [homeExploreProject, setHomeExploreProject] = useState(null);
  const [discordError, setDiscordError] = useState(null);

  const navigate = useCallback((nextPage) => {
    const target = PAGE_TO_PATH[nextPage] ? nextPage : "home";
    const targetPath = PAGE_TO_PATH[target];
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    setPage(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPage(getPageFromLocation());
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    getCurrentUser()
      .then((session) => {
        if (!session?.valid && !session?.authenticated) {
          sessionStorage.removeItem(LOGIN_RETURN_PATH_KEY);
          sessionStorage.removeItem("mctracker_login_return_hash");
          return;
        }
        const member = session.member || {};
        const discordId = session.discordId || member.discordId || member.id;
        setUser({
          name: member.displayName || member.username || discordId,
          discordId,
          member,
          roles: session.roles || member.roles || [],
        });
        setDiscordError(null);
        const returnPath = sessionStorage.getItem(LOGIN_RETURN_PATH_KEY) || sessionStorage.getItem("mctracker_login_return_hash");
        if (returnPath === "/projects" || returnPath === "#projects") {
          sessionStorage.removeItem(LOGIN_RETURN_PATH_KEY);
          sessionStorage.removeItem("mctracker_login_return_hash");
          window.history.replaceState({}, "", "/projects");
          setPage("projects");
        }
      })
      .catch(() => {
        setUser(null);
        sessionStorage.removeItem(LOGIN_RETURN_PATH_KEY);
        sessionStorage.removeItem("mctracker_login_return_hash");
      });

    const authError = new URLSearchParams(window.location.search).get("auth_error");
    if (authError) setDiscordError(authError);
  }, []);

  useEffect(() => {
    getRepos()
      .then((data) => setProjects((data.items || []).map(repoToProject)))
      .catch(() => setProjects([]));
  }, []);

  const handleLogin = useCallback(() => {
    window.location.href = "/src/Component/Login/login.html";
  }, []);

  const handleLogout = useCallback(() => {
    logout().catch(() => {});
    setUser(null);
    setVisitorPreview(false);
  }, []);

  const handleToggleLeader = useCallback((nextLeader) => {
    if (!nextLeader) {
      setVisitorPreview(true);
      return;
    }

    if (!user) {
      sessionStorage.setItem(LOGIN_RETURN_PATH_KEY, "/projects");
      handleLogin();
      return;
    }

    setVisitorPreview(false);
  }, [user, handleLogin]);

  const handleStartEdit = useCallback(
    (project) => {
      setEditingProject(project);
      navigate("edit");
    },
    [navigate]
  );

  const handleDeleteProject = useCallback((projectId) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  }, []);

  const handleSaveProject = useCallback(
    (savedData) => {
      if (page === "edit" && editingProject) {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === editingProject.id ? { ...p, ...savedData, id: p.id } : p
          )
        );
        setEditingProject(null);
      } else {
        const slug = (savedData.title || "project")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        const newProject = {
          ...savedData,
          id: `${slug || "project"}-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        setProjects((prev) => [newProject, ...prev]);
      }
      navigate("projects");
    },
    [page, editingProject, navigate]
  );

  const featuredProjects = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    return (featured.length > 0 ? featured : projects).slice(0, 3);
  }, [projects]);

  if (page === "login") {
    return (
      <div className="light-nav-page">
        <Navbar
          user={user}
          variant="light"
          activePage="login"
          onNavigate={navigate}
          onLogin={() => navigate("home")}
          onLogoutClick={handleLogout}
        />
        <DiscordLogin error={discordError} />
        <Footer
          showBanner={false}
          onNavigate={navigate}
          onLeaderLogin={() => navigate("home")}
        />
      </div>
    );
  }

  if (page === "account") {
    return (
      <div className="light-nav-page">
        <Navbar
          user={user}
          variant="light"
          activePage="account"
          onNavigate={navigate}
          onLogin={handleLogin}
          onLogoutClick={handleLogout}
        />
        <AccountPage user={user} />
        <Footer
          showBanner={false}
          onNavigate={navigate}
          onLeaderLogin={handleLogin}
        />
      </div>
    );
  }

  if (page === "projects") {
    return (
      <>
        <Navbar
          user={user}
          variant="light"
          activePage="projects"
          onNavigate={navigate}
          onLoginClick={handleLogin}
          onLogoutClick={handleLogout}
        />
        <ProjectsPage
          projects={projects}
          isLeader={Boolean(user) && !visitorPreview}
          onToggleLeader={handleToggleLeader}
          onAddProject={() => navigate("add")}
          onEditProject={handleStartEdit}
          onDeleteProject={handleDeleteProject}
        />
        <Footer
          showBanner={false}
          onNavigate={navigate}
          onLeaderLogin={handleLogin}
        />
      </>
    );
  }

  if (page === "add" || page === "edit") {
    const isEdit = page === "edit" && Boolean(editingProject);
    return (
      <>
        <Navbar
          user={user}
          variant="light"
          activePage="projects"
          onNavigate={navigate}
          onLoginClick={handleLogin}
          onLogoutClick={handleLogout}
        />
        <ProjectFormPage
          mode={isEdit ? "edit" : "add"}
          initialProject={isEdit ? editingProject : null}
          onBack={() => navigate("projects")}
          onCancel={() => navigate("projects")}
          onSubmit={handleSaveProject}
          renderPreviewCard={(draft) => <ProjectCard project={draft} isPreview />}
        />
        <Footer
          showBanner={false}
          onNavigate={navigate}
          onLeaderLogin={handleLogin}
        />
      </>
    );
  }

  return (
    <>
      <Hero
        user={user}
        onNavigate={navigate}
        onLoginClick={handleLogin}
        onLogoutClick={handleLogout}
      />
      <IntroSection />
      <FeaturedProjects
        projects={featuredProjects}
        onExplore={setHomeExploreProject}
      />
      <HowItWorks onStartTracking={() => navigate("projects")} />
      <Footer
        showBanner
        onNavigate={navigate}
        onLeaderLogin={handleLogin}
      />
      <ExploreProjectModal
        project={homeExploreProject}
        isOpen={Boolean(homeExploreProject)}
        onClose={() => setHomeExploreProject(null)}
      />
    </>
  );
}

export default App;
