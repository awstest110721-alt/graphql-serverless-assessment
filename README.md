# AWS GraphQL Serverless Architecture with RDS Integration

## 1. Project Overview

This project implements a GraphQL-based application infrastructure on AWS with automated CI/CD deployment using GitHub Actions.

The architecture includes a React frontend hosted on Amazon S3 and delivered through Amazon CloudFront, a GraphQL API using AWS Lambda and API Gateway, an ECS Fargate containerized backend, and an Amazon RDS PostgreSQL database.

The infrastructure also includes VPC networking, VPC endpoints, IAM roles, AWS Secrets Manager, CloudWatch monitoring, and ECS auto scaling.

## 2. Architecture Diagram

![AWS Infrastructure Architecture](docs/architecture.png)

The architecture diagram represents the deployed AWS infrastructure and CI/CD workflow.

## 3. Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, GraphQL, Express |
| Serverless | AWS Lambda, API Gateway, AWS SAM |
| Containerization | Docker |
| Container Registry | Amazon ECR |
| Container Service | Amazon ECS Fargate |
| Database | Amazon RDS PostgreSQL |
| Storage | Amazon S3 |
| CDN | Amazon CloudFront |
| CI/CD | GitHub Actions |
| Security | IAM, Security Groups, Secrets Manager |
| Networking | Amazon VPC, Subnets, VPC Endpoints |
| Monitoring | Amazon CloudWatch |

## 4. AWS Infrastructure

### Frontend
- React application built using Vite.
- Static frontend files hosted in Amazon S3.
- Amazon CloudFront configured for S3 frontend delivery.

### GraphQL API
- GraphQL API deployed using AWS Lambda.
- Amazon API Gateway provides the API endpoint.
- AWS SAM is used for serverless deployment.
- Lambda connects to Amazon RDS PostgreSQL.

### ECS Backend
- Dockerized GraphQL backend.
- Docker images stored in Amazon ECR.
- Amazon ECS Fargate runs the containerized application.
- ECS service: `graphql-server`
- ECS cluster: `graphql-cluster`

### Database
- Amazon RDS PostgreSQL.
- Database credentials managed through AWS Secrets Manager.
- Lambda-to-RDS integration tested successfully.

## 5. VPC and Networking

**AWS Region:** `ap-south-1`

| Network Component | Configuration |
|---|---|
| VPC ID | `vpc-062922df06abe8dea` |
| VPC CIDR | `172.31.0.0/16` |
| Private Subnet 1 | `172.31.64.0/20` |
| Private Subnet 2 | `172.31.48.0/20` |
| Security Groups | Configured |
| Network ACL | Default NACL |

### VPC Endpoints

The following VPC endpoints are configured:

1. Amazon S3 – Gateway Endpoint
2. AWS Secrets Manager – Interface Endpoint
3. Amazon ECR API – Interface Endpoint
4. Amazon ECR DKR – Interface Endpoint
5. Amazon CloudWatch Logs – Interface Endpoint

These endpoints provide private connectivity to supported AWS services from resources inside the VPC.

## 6. CI/CD Pipeline

GitHub Actions automates the deployment process.

Pipeline workflow:

1. Developer pushes code to the GitHub repository.
2. GitHub Actions workflow starts.
3. AWS credentials are configured using GitHub Secrets.
4. React frontend is built.
5. Frontend files are deployed to Amazon S3.
6. AWS SAM builds and deploys the Lambda application.
7. Docker image is built.
8. Docker image is pushed to Amazon ECR.
9. ECS task definition is updated.
10. ECS service is updated with the new task definition.
11. ECS deployment stability is verified.

**Workflow triggers:**
- Push to `main` branch.
- Manual workflow dispatch.

## 7. Security Configuration

- IAM roles and policies for AWS resource access.
- AWS Secrets Manager for database credentials.
- Security Groups for network traffic control.
- Default Network ACL for subnet-level network filtering.
- Private networking for database and backend resources.

## 8. Monitoring and Observability

Amazon CloudWatch is used for monitoring.

Configured log groups:

- `/aws/lambda/graphql-lambda-sam`
- `/ecs/graphql-server`
- `/aws/events/ecs/containerinsights/graphql-cluster/performance`

Configured CloudWatch alarms include:

- ECS CPU utilization
- ECS memory utilization
- RDS database connections
- Lambda execution duration
- Lambda errors

CloudWatch provides logs, metrics, and alarm notifications for infrastructure monitoring.

## 9. Auto Scaling

Amazon ECS Application Auto Scaling is configured.

| Setting | Value |
|---|---|
| ECS Cluster | `graphql-cluster` |
| ECS Service | `graphql-server` |
| Minimum Tasks | 1 |
| Maximum Tasks | 2 |

## 10. Rollback

ECS supports rollback by updating the service to a previous task definition revision.

Manual rollback command:

```bash
aws ecs update-service \
  --cluster graphql-cluster \
  --service graphql-server \
  --task-definition graphql-cluster-taskdef:10 \
  --region ap-south-1
```

Wait for the service to stabilize:

```bash
aws ecs wait services-stable \
  --cluster graphql-cluster \
  --services graphql-server \
  --region ap-south-1
```

The ECS task definition rollback mechanism was tested. The tested revisions used the same container image, so application-version rollback was not independently verified.

## 11. Deployment Verification

The following infrastructure components were configured and checked:

- React frontend deployment to S3.
- CloudFront frontend delivery.
- GraphQL API deployment.
- Lambda-to-RDS database integration.
- ECS Fargate service deployment.
- ECR image repository.
- Secrets Manager integration.
- VPC endpoints.
- CloudWatch logs and alarms.
- ECS scaling capacity.
- ECS task definition rollback.

Note: ECS-to-RDS connectivity has not been independently verified.

## 12. Conclusion

This project demonstrates the implementation of an AWS-based GraphQL application infrastructure using serverless computing, containerization, managed database services, automated CI/CD, secure networking, and monitoring.

The solution combines AWS managed services to provide a scalable and maintainable deployment architecture.
