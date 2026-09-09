# Medinfras API

## Prepare projects

### 1. Create MedinfrasAPI MS Visual Studio Solution
```
mkdir MedinfrasAPI
cd MedinfrasAPI
dotnet new sln -n MedinfrasAPI
```

### 2. Create and add HL7 BBraun library project
```
cd MedinfrasAPI
dotnet new classlib -n HL7BBraun
```
#### Add required packages
Packages required for HL7 BBraun library:
- Efferent-Health HL7-V2 library (HL7-V2)
- .NET Analyzers (Microsoft.CodeAnalysis.NetAnalyzers)
```
dotnet add package HL7-V2
dotnet add package Microsoft.CodeAnalysis.NetAnalyzers
```
#### Add HL7 BBraun library to MedinfrasAPI solution
```
cd to solution directory
dotnet sln MedinfrasAPI.sln add HL7.BBraun/src/HL7.BBraun.csproj
dotnet sln MedinfrasAPI.sln add HL7.BBraun/test/HL7.BBraun.Test.csproj
```
#### .NET Analyzers configurations
Create a default .editorconfig (the configuration for .NET analyzers)
```
cd to solution directory
dotnet new editorconfig
```

### 3. Create Message Broker library and test project
```
cd to solution directory
mkdir -p MessageBroker/src
mkdir -p MessageBroker/test
cd MessageBroker
dotnet new classlib -n MessageBroker -o ./src
dotnet new xunit -n MessageBroker.Test -o ./test
```
#### Add to MedinfrasAPI solution
```
cd to solution directory
dotnet sln MedinfrasAPI.sln add MessageBroker/src/MessageBroker.csproj
dotnet sln MedinfrasAPI.sln add MessageBroker/test/MessageBroker.Test.csproj
```
#### Add HL7 BBraun library reference
```
dotnet add reference ../../HL7.BBraun/src/HL7.BBraun.csproj
```
#### Add required libraries
```
dotnet add package HL7-V2
dotnet add package RabbitMQ.Client
dotnet add package Microsoft.Extensions.Configuration
dotnet add package Microsoft.Extensions.Configuration.Json
dotnet add package Moq
```
#### To run the unit test
```
dotnet test
dotnet test --logger "console;verbosity=detailed"  --> to enable Console.WriteLine() output.
```

### 4. Create HL7 Message Publisher/Subscribe
```
cd to solution directory
mkdir -p PubSub/src
cd PubSub
dotnet new console -n PubSub -o ./src
```
#### Add required libraries
```
dotnet add package Newtonsoft.Json
```
#### Add references
```
cd to PubSub/src
dotnet add reference ../../PubSub/src/PubSub.csproj
dotnet add reference ../../HL7.BBraun/src/HL7.BBraun.csproj 
```
#### Add to MedinfrasAPI solution
```
cd to solution directory
dotnet sln MedinfrasAPI.sln add ./PubSub/src/PubSub.csproj
```
