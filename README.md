# Deploy a Scalable Web Application (Kubernetes)

Application Node.js conteneurisée et déployée sur Kubernetes avec ConfigMap, Secret, PersistentVolume, Service, Ingress et HorizontalPodAutoscaler (HPA).

## Structure
- `app/` : Application Node.js (`server.js`, `package.json`, `Dockerfile`)
- `k8s/` : Manifestes Kubernetes (`configmap.yaml`, `secret.yaml`, `storage.yaml`, `deployment.yaml`, `service.yaml`, `ingress.yaml`, `hpa.yaml`)

## 1. Démarrer le cluster (Minikube)
```bash
minikube start
minikube addons enable ingress
minikube addons enable metrics-server
```

## 2. Build & Push de l'image Docker
```bash
cd app
docker build -t nadir958/scalable-web-app:v1 .
docker push nadir958/scalable-web-app:v1
```

## 3. Déployer sur Kubernetes
```bash
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/storage.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/ingress.yaml
kubectl apply -f k8s/hpa.yaml
```

## 4. Tester l'accès & la persistance
```bash
kubectl get pods,svc,ingress,pv,pvc,hpa
curl -H "Host: web-app.local" http://$(minikube ip)
```

## 5. Tester l'autoscaling (HPA) & Monitoring
```bash
# Générer de la charge
kubectl run -i --tty load-generator --rm --image=busybox:1.28 --restart=Never -- /bin/sh -c "while sleep 0.01; do wget -q -O- http://web-app-service; done"

# Observer le scaling et les métriques
kubectl get hpa -w
kubectl top pods
kubectl logs -l app=web-app --tail=50
kubectl describe deployment web-app-deployment
```

## 6. Résultats d'exécution & Monitoring (k3s)
- **Pods, Service, Ingress, PV/PVC, HPA** : 2 pods `Running`, `web-app-pvc` `Bound`, `web-app-hpa` actif (`cpu: 3%/50%`, min `2`, max `5`).
- **Test Ingress & Persistance** (`curl -s -H "Host: web-app.local" http://localhost`) :
  - Requête 1 : `{"app":"scalable-web-app","env":"production","visits":1,"pod":"web-app-deployment-7d45dd68c5-7grth"}`
  - Requête 2 : `{"app":"scalable-web-app","env":"production","visits":2,"pod":"web-app-deployment-7d45dd68c5-phb6g"}`
- **`kubectl top pods`** : `1m` CPU, `21Mi` / `26Mi` RAM.

![Kubernetes Verification](screenshots/k8s-verification.png)
