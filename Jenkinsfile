po
ipeline {
    agent any

    options {
        skipDefaultCheckout()
        timestamps()
    }

    environment {
        PROJECT_DIR    = '/home/mahir/employee-mgmt'
        BACKEND_IMAGE  = 'employee-mgmt-backend:prod'
        FRONTEND_IMAGE = 'employee-mgmt-frontend:prod'
    }

    stages {
        stage('Lint Dockerfiles (Hadolint)') {
            steps {
                dir("${env.PROJECT_DIR}") {
                    sh 'hadolint backend/Dockerfile'
                    sh 'hadolint frontend/Dockerfile'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                dir("${env.PROJECT_DIR}") {
                    sh "docker build -t ${env.BACKEND_IMAGE} ./backend"
                    sh "docker build -f frontend/Dockerfile -t ${env.FRONTEND_IMAGE} ."
                }
            }
        }

        stage('Security Scan - Vulnerabilities (Trivy)') {
            steps {
                sh "trivy image --severity CRITICAL --exit-code 1 ${env.BACKEND_IMAGE}"
                sh "trivy image --severity CRITICAL --exit-code 1 ${env.FRONTEND_IMAGE}"
            }
        }

        stage('Security Scan - Best Practices (Dockle)') {
            steps {
                sh "dockle ${env.BACKEND_IMAGE}"
                sh "dockle ${env.FRONTEND_IMAGE}"
            }
        }
    }

    post {
        success {
            echo 'All Hadolint, Trivy (CRITICAL), and Dockle checks passed!'
        }
        failure {
            echo 'Pipeline failed! Review the stage logs above for lint or CRITICAL security findings.'
        }
    }
}
