pipeline {
    agent any

    options {
        skipDefaultCheckout()
        timestamps()
    }

    environment {
        PROJECT_DIR    = '/home/mahir/employee-mgmt'
        GHCR_REGISTRY  = 'ghcr.io'
        GHCR_USER      = 'mahir339'
        BACKEND_IMAGE  = 'employee-mgmt-backend:prod'
        FRONTEND_IMAGE = 'employee-mgmt-frontend:prod'
        COSIGN_PUB_KEY = '/etc/cosign/cosign.pub'
    }

    stages {
        stage('Lint Dockerfiles (Hadolint)') {
            steps {
                sh '''
                    cd "${PROJECT_DIR}"
                    hadolint backend/Dockerfile
                    hadolint frontend/Dockerfile
                '''
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                    cd "${PROJECT_DIR}"
                    docker build -t "${BACKEND_IMAGE}" ./backend
                    docker build -f frontend/Dockerfile -t "${FRONTEND_IMAGE}" .
                '''
            }
        }

        stage('Security Scan - Vulnerabilities (Trivy)') {
            steps {
                sh '''
                    trivy image --severity CRITICAL --exit-code 1 "${BACKEND_IMAGE}"
                    trivy image --severity CRITICAL --exit-code 1 "${FRONTEND_IMAGE}"
                '''
            }
        }

        stage('Security Scan - Best Practices (Dockle)') {
            steps {
                sh '''
                    dockle "${BACKEND_IMAGE}"
                    dockle "${FRONTEND_IMAGE}"
                '''
            }
        }

        stage('Generate & Archive SBOMs (Syft)') {
            steps {
                sh '''
                    mkdir -p "${WORKSPACE}/sbom"
                    syft scan "docker:${BACKEND_IMAGE}" -o cyclonedx-json > "${WORKSPACE}/sbom/backend-prod.cdx.json"
                    syft scan "docker:${FRONTEND_IMAGE}" -o spdx-json > "${WORKSPACE}/sbom/frontend-prod.spdx.json"
                    ls -lh "${WORKSPACE}/sbom/"
                '''
                archiveArtifacts artifacts: 'sbom/*.json', fingerprint: true
            }
        }

        stage('Push Images to GHCR') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'ghcr-creds',
                    usernameVariable: 'GHCR_LOGIN_USER',
                    passwordVariable: 'GHCR_TOKEN'
                )]) {
                    sh '''
                        set -e
                        echo "${GHCR_TOKEN}" | docker login "${GHCR_REGISTRY}" -u "${GHCR_LOGIN_USER}" --password-stdin

                        REMOTE_BACKEND="${GHCR_REGISTRY}/${GHCR_USER}/employee-mgmt-backend:prod"
                        REMOTE_FRONTEND="${GHCR_REGISTRY}/${GHCR_USER}/employee-mgmt-frontend:prod"

                        docker tag "${BACKEND_IMAGE}" "${REMOTE_BACKEND}"
                        docker tag "${FRONTEND_IMAGE}" "${REMOTE_FRONTEND}"

                        docker push "${REMOTE_BACKEND}"
                        docker push "${REMOTE_FRONTEND}"

                        BACKEND_SHA="$(docker image inspect "${REMOTE_BACKEND}" --format '{{range .RepoDigests}}{{println .}}{{end}}' | grep "^${REMOTE_BACKEND%@*}@" | head -n 1)"
                        FRONTEND_SHA="$(docker image inspect "${REMOTE_FRONTEND}" --format '{{range .RepoDigests}}{{println .}}{{end}}' | grep "^${REMOTE_FRONTEND%@*}@" | head -n 1)"
                        echo "${BACKEND_SHA}" > "${WORKSPACE}/backend.digest"
                        echo "${FRONTEND_SHA}" > "${WORKSPACE}/frontend.digest"

                        cat "${WORKSPACE}/backend.digest"
                        cat "${WORKSPACE}/frontend.digest"
                    '''
                }
            }
        }

        stage('Sign & Verify Images (Cosign)') {
            steps {
                withCredentials([
                    file(credentialsId: 'cosign-private-key', variable: 'COSIGN_KEY_FILE'),
                    string(credentialsId: 'cosign-key-password', variable: 'COSIGN_PASSWORD')
                ]) {
                    sh '''
                        set -e
                        BACKEND_DIGEST="$(cat "${WORKSPACE}/backend.digest")"
                        FRONTEND_DIGEST="$(cat "${WORKSPACE}/frontend.digest")"

                        cosign sign --key "${COSIGN_KEY_FILE}" --yes "${BACKEND_DIGEST}"
                        cosign sign --key "${COSIGN_KEY_FILE}" --yes "${FRONTEND_DIGEST}"

                        cosign verify --key "${COSIGN_PUB_KEY}" "${BACKEND_DIGEST}"
                        cosign verify --key "${COSIGN_PUB_KEY}" "${FRONTEND_DIGEST}"
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'docker logout ghcr.io >/dev/null 2>&1 || true'
        }
        success {
            echo 'All D-2 security gates, Syft SBOM artifacts, GHCR pushes, and Cosign verifications passed!'
        }
        failure {
            echo 'Pipeline failed! Review the stage logs above.'
        }
    }
}
