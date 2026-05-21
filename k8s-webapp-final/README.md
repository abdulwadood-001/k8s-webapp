# k8s-webapp

A simple Node.js + PostgreSQL web app used for the CSC418 DevOps Lab Project.  
It demonstrates a full CI/CD pipeline: Jenkins → Docker → Kubernetes → Prometheus/Grafana.

## Directory Structure

```
.
├── app/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── k8s/
│   ├── db-deployment.yml
│   ├── db-pvc.yaml
│   ├── web-deployment.yml
│   ├── web-hpa.yml
│   └── web-service.yml
├── Jenkinsfile
└── README.md
```

## Before You Push

1. Replace `abdulwadood001` in `Jenkinsfile` and `k8s/web-deployment.yml`.
2. Replace `abdulwadood-001` in `Jenkinsfile`.
3. Add Jenkins credentials:
   - `github-pat` — GitHub Personal Access Token
   - `dockerhub-creds` — DockerHub username + password

## Jenkins Setup

1. Launch an AWS EC2 instance (Ubuntu 22.04, t2.medium recommended).
2. Install Java, Jenkins, Docker, kubectl, Minikube, and Helm.
3. Install Jenkins plugins: **Git**, **GitHub**, **Pipeline**, **Docker Pipeline**, **Docker Commons**, **Kubernetes**.
4. Create a Pipeline job pointing to this repo, using the `Jenkinsfile`.
5. Set up a GitHub Webhook: `http://<EC2_PUBLIC_IP>:8080/github-webhook/`

## Jenkins Permissions for Kubernetes

```bash
sudo mkdir -p /var/lib/jenkins/.kube
sudo cp /home/ubuntu/.kube/config /var/lib/jenkins/.kube/config
sudo chown -R jenkins:jenkins /var/lib/jenkins/.kube
sudo chmod -R a+r  /home/ubuntu/.minikube
sudo find /home/ubuntu/.minikube -type d -exec chmod a+x {} \;
```

## Accessing Grafana

```bash
# Get NodePort
kubectl get svc grafana -n monitoring

# Get admin password (if not set via helm)
kubectl get secret --namespace monitoring grafana \
  -o jsonpath="{.data.admin-password}" | base64 --decode
```

Navigate to `http://<EC2_PUBLIC_IP>:<GRAFANA_NODEPORT>` and add Prometheus as a data source:
- URL: `http://prometheus-server.monitoring.svc.cluster.local`
