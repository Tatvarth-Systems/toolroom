/**
 * Skills that job ads in India often name. Other ways to write the same skill follow after "=".
 * Words that also mean something else, such as Go, R or Word, are left out or only listed in a longer form.
 */
const LINES = `
JavaScript = JS, ECMAScript
TypeScript
Python
Java
Kotlin
C++
C#
.NET = dotnet, ASP.NET
PHP
Laravel
Ruby on Rails = Rails
Golang = Go language
React = React.js, ReactJS
React Native
Angular = AngularJS
Vue.js = Vue, VueJS
Next.js = NextJS
Node.js = NodeJS
Express.js = ExpressJS
Spring Boot
Django
Flask
FastAPI
Flutter
Android
iOS
HTML = HTML5
CSS = CSS3
Tailwind CSS = Tailwind
Bootstrap
WordPress
Shopify
Magento
REST API = REST APIs, RESTful API, RESTful APIs, RESTful
GraphQL
Microservices
SQL
MySQL
PostgreSQL = Postgres
SQL Server = MSSQL, MS SQL
Oracle
MongoDB
Redis
Kafka
Elasticsearch
Firebase
AWS = Amazon Web Services
Azure
Google Cloud = GCP, Google Cloud Platform
Docker
Kubernetes = K8s
Terraform
Jenkins
CI/CD = continuous integration
Git
GitHub
Linux
DevOps
Selenium
Playwright
Manual testing
Automation testing = test automation
Unit testing
Postman
Jira
Confluence
Agile
Scrum
Kanban
Machine learning = ML
Deep learning
Artificial intelligence = AI
Generative AI = GenAI
NLP = natural language processing
TensorFlow
PyTorch
pandas
NumPy
Data analysis = data analytics
Data visualization = data visualisation
Data entry
Power BI = PowerBI
Tableau
Looker
ETL
Snowflake
Databricks
Airflow
Statistics
Excel = MS Excel, Microsoft Excel, Advanced Excel
VLOOKUP
XLOOKUP
Pivot tables
Macros = VBA
MS Office = Microsoft Office
MS Word = Microsoft Word
PowerPoint = MS PowerPoint
Google Sheets
Google Workspace = G Suite
Tally = Tally Prime, Tally ERP, TallyPrime
Zoho Books
QuickBooks
SAP
SAP FICO = SAP FI
GST = goods and services tax
GST returns = GST filing, GST return filing
GSTR-2B
TDS = tax deducted at source
Income tax
Bank reconciliation = BRS
Accounts payable
Accounts receivable
Bookkeeping
Invoicing = billing
Budgeting
Forecasting
Financial analysis
Financial modelling = financial modeling
Financial reporting
Auditing = internal audit, statutory audit
Taxation
Ind AS
IFRS
MIS reporting = MIS reports, MIS report
Payroll
PF and ESI = EPF, ESIC
Recruitment = recruiting, talent acquisition
Onboarding
Employee engagement
Performance management
Labour law = labour laws
HRMS
Digital marketing
SEO = search engine optimization, search engine optimisation
SEM
Google Ads = AdWords
Meta Ads = Facebook Ads
Google Analytics = GA4
Google Search Console
Social media marketing = SMM
Email marketing
Content marketing
Content writing
Copywriting
Lead generation
CRM = customer relationship management
Salesforce
HubSpot
Zoho CRM
B2B
B2C
Cold calling
Inside sales
Field sales
Channel sales
Key account management = account management
Business development
Negotiation
Customer service = customer support
Market research
E-commerce = ecommerce
Figma
Photoshop = Adobe Photoshop
Illustrator = Adobe Illustrator
InDesign
Premiere Pro
After Effects
Canva
UI design = UI/UX, UX/UI, user interface design
UX research = user research
Wireframing = wireframes
Prototyping = prototypes
Graphic design
Video editing
AutoCAD = Auto CAD
SolidWorks
CATIA
Revit
STAAD Pro = STAAD.Pro
MATLAB
PLC
SCADA
CNC
Quality control
Quality assurance
Six Sigma
Lean manufacturing
Kaizen
5S
ISO 9001
Preventive maintenance
Production planning
Inventory management = inventory control, stock management
Supply chain management = supply chain
Procurement
Vendor management = supplier management
Logistics
Warehouse management
Import and export = EXIM
Project management
Product management
Stakeholder management
Business analysis
Requirement gathering = requirements gathering
User stories
Change management
Risk management
Team leadership = team lead, leading a team, team management
Communication skills = communication
Problem solving
Time management
Presentation skills = presentations
Report writing
Training
Mentoring = coaching
Cyber security = cybersecurity, information security
Network administration = networking
Active Directory
Troubleshooting
Technical support
Nursing
Patient care
Pharmacy
Teaching
Curriculum development
Lesson planning
Hindi
English
Marathi
Tamil
Telugu
Kannada
Bengali
Gujarati
Malayalam
Punjabi`;

export type Skill = { name: string; others: string[] };

export const SKILLS: readonly Skill[] = LINES.trim()
  .split("\n")
  .map((line) => {
    const [name, others = ""] = line.split(" = ");
    return { name, others: others ? others.split(", ") : [] };
  });
