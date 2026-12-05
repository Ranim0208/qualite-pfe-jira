# Commandes de mesure (reproductibles)

Pre-requis : Docker. Jeton SonarQube dans la variable SONAR_TOKEN.

1. Demarrer SonarQube : docker compose -f analyse\docker-compose.yml up -d sonarqube
2. Sortir le tag : git worktree add ..\qualite-baseline v0-baseline
3. $env:SRC = "C:/dev/qualite-baseline"
4. docker compose -f analyse\docker-compose.yml run --rm scanner sonar-scanner "-Dproject.settings=/config/sonar-project.properties" "-Dsonar.projectVersion=v0-baseline"
5. Exporter les mesures : voir docs/mesures/v0/sonarqube-lecture.md
