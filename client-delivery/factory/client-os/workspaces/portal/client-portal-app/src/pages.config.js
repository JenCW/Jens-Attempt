import AdminChecklist from './pages/AdminChecklist.jsx';
import Assets from './pages/Assets.jsx';
import Chat from './pages/Chat.jsx';
import ClientOnboarding from './pages/ClientOnboarding.jsx';
import Contact from './pages/Contact.jsx';
import Content from './pages/Content.jsx';
import ContentCreator from './pages/ContentCreator.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Deliverables from './pages/Deliverables.jsx';
import Forms from './pages/Forms.jsx';
import Home from './pages/Home.jsx';
import MarketingAutomation from './pages/MarketingAutomation.jsx';
import MonthlyContent from './pages/MonthlyContent.jsx';
import Reports from './pages/Reports.jsx';
import Sales from './pages/Sales.jsx';
import WebsiteProgress from './pages/WebsiteProgress.jsx';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminChecklist": AdminChecklist,
    "Assets": Assets,
    "Chat": Chat,
    "ClientOnboarding": ClientOnboarding,
    "Contact": Contact,
    "Content": Content,
    "ContentCreator": ContentCreator,
    "Dashboard": Dashboard,
    "Deliverables": Deliverables,
    "Forms": Forms,
    "Home": Home,
    "MarketingAutomation": MarketingAutomation,
    "MonthlyContent": MonthlyContent,
    "Reports": Reports,
    "Sales": Sales,
    "WebsiteProgress": WebsiteProgress,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};