# Project Class Diagram

```mermaid
classDiagram
    %% Frontend Components
    class App {
        +render()
    }
    
    class AuthContext {
        +currentUser: User
        +isAdmin: boolean
        +loading: boolean
        +signInWithGoogle()
        +logout()
    }
    
    class LoginPage {
        +handleGoogleSignIn()
    }
    
    class FarmerDashboard {
        +activeTab: string
        +handleLogout()
    }
    
    class FederatedPrediction {
        +formData: Object
        +prediction: Object
        +handleSubmit()
        +handleChange()
    }
    
    class TrainingDataForm {
        +formData: Object
        +handleSubmit()
    }
    
    class LocalTraining {
        +trainModel()
        +sendWeights()
    }
    
    class ContributionHistory {
        +history: Array
        +fetchHistory()
    }

    %% Relationships
    App --> AuthContext : uses
    App --> LoginPage : routes to
    App --> FarmerDashboard : routes to
    FarmerDashboard --> FederatedPrediction : renders
    FarmerDashboard --> TrainingDataForm : renders
    FarmerDashboard --> LocalTraining : renders
    FarmerDashboard --> ContributionHistory : renders
    LoginPage --> AuthContext : uses
    FarmerDashboard --> AuthContext : uses

    %% Backend Services
    class AggregatorServer {
        +federatedAverage(updates)
        +processUpdates()
        +start()
    }
    
    %% Python Scripts
    class FederatedServer {
        +run_prediction(input)
        +aggregate_updates()
        +upload_model_to_firebase()
    }
    
    class TrainModelFromCSV {
        +train_model()
    }

    %% Data Models (Conceptual)
    class User {
        +state_name: string
        +district_name: string
        +season: string
        +crop: string
        +area: number
    }
    
    class GlobalModel {
        +weights: Array
        +version: number
        +lastUpdated: timestamp
    }

    %% External Interactions
    FederatedPrediction ..> FederatedServer : POST /run_prediction (via Ngrok)
    FederatedServer ..> AggregatorServer : (Indirect via Firebase)
    AggregatorServer ..> GlobalModel : updates
    FederatedServer ..> GlobalModel : reads/writes
```
