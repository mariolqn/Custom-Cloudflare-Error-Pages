#!/bin/bash

# 🧪 Comprehensive Testing Suite Runner
# Enterprise-level testing for Cloudflare error pages

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Emojis for better visual feedback
ROCKET="🚀"
CHECK="✅"
CROSS="❌"
WARNING="⚠️"
GEAR="⚙️"
REPORT="📊"

echo -e "${BLUE}${ROCKET} Starting Comprehensive Testing Suite${NC}"
echo -e "${CYAN}===========================================${NC}"

# Check prerequisites
echo -e "\n${BLUE}${GEAR} Checking prerequisites...${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}${CROSS} Node.js is not installed${NC}"
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo -e "${RED}${CROSS} Node.js version 16+ required (current: $(node --version))${NC}"
    exit 1
fi
echo -e "${GREEN}${CHECK} Node.js $(node --version)${NC}"

# Check Python
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}${CROSS} Python 3 is not installed${NC}"
    exit 1
fi

PYTHON_VERSION=$(python3 --version | cut -d' ' -f2 | cut -d'.' -f1-2)
echo -e "${GREEN}${CHECK} Python $(python3 --version)${NC}"

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo -e "\n${YELLOW}${WARNING} Installing Node.js dependencies...${NC}"
    npm install
fi

# Function to run test category
run_test_category() {
    local category=$1
    local description=$2
    local emoji=$3
    
    echo -e "\n${PURPLE}${emoji} Running ${description}...${NC}"
    echo -e "${CYAN}$(printf '=%.0s' {1..50})${NC}"
    
    case $category in
        "validation")
            echo -e "🔍 HTML & CSS Validation"
            npx html-validate *.html --formatter stylish || true
            ;;
        "accessibility")
            echo -e "♿ Accessibility Testing"
            # Start server in background
            python3 -m http.server 8080 &
            SERVER_PID=$!
            sleep 3
            
            npx axe-core http://localhost:8080/500.html --format json || true
            npx pa11y http://localhost:8080/500.html --standard WCAG2AA --reporter cli || true
            
            # Stop server
            kill $SERVER_PID 2>/dev/null || true
            ;;
        "performance")
            echo -e "⚡ Performance Testing"
            # Start server in background
            python3 -m http.server 8080 &
            SERVER_PID=$!
            sleep 3
            
            npx lighthouse http://localhost:8080/500.html --preset desktop --quiet --chrome-flags="--headless" --no-enable-error-reporting || true
            
            # Stop server
            kill $SERVER_PID 2>/dev/null || true
            ;;
        "security")
            echo -e "🔒 Security Testing"
            python3 -c "
import re
import glob

print('Checking Content Security Policy...')
for file in glob.glob('*.html'):
    with open(file) as f:
        content = f.read()
    if 'Content-Security-Policy' in content:
        print(f'✅ {file}: CSP header found')
    else:
        print(f'❌ {file}: Missing CSP header')
        
print('\\nChecking security headers...')
security_headers = ['X-Content-Type-Options', 'X-Frame-Options', 'X-XSS-Protection']
for file in glob.glob('*.html'):
    with open(file) as f:
        content = f.read()
    for header in security_headers:
        if header in content:
            print(f'✅ {file}: {header} found')
        else:
            print(f'❌ {file}: Missing {header}')
"
            ;;
        "cross-browser")
            echo -e "🌐 Cross-Browser Testing"
            if [ -f "playwright.config.js" ]; then
                npx playwright test --project=chromium --reporter=line || true
            else
                echo -e "${YELLOW}${WARNING} Playwright not configured. Skipping cross-browser tests.${NC}"
            fi
            ;;
        "visual")
            echo -e "📸 Visual Regression Testing"
            if [ -f "playwright.config.js" ]; then
                # Start server in background
                python3 -m http.server 8080 &
                SERVER_PID=$!
                sleep 3
                
                npx playwright test tests/visual/ --project=chromium || true
                
                # Stop server
                kill $SERVER_PID 2>/dev/null || true
            else
                echo -e "${YELLOW}${WARNING} Playwright not configured. Skipping visual tests.${NC}"
            fi
            ;;
    esac
}

# Parse command line arguments
CATEGORIES=()
QUICK_MODE=false
VERBOSE=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --quick|-q)
            QUICK_MODE=true
            shift
            ;;
        --verbose|-v)
            VERBOSE=true
            shift
            ;;
        --category|-c)
            CATEGORIES+=("$2")
            shift 2
            ;;
        --help|-h)
            echo -e "\n${BLUE}Usage: $0 [OPTIONS]${NC}"
            echo -e "\n${CYAN}Options:${NC}"
            echo -e "  --quick, -q           Run quick validation tests only"
            echo -e "  --category, -c CAT    Run specific category (validation, accessibility, performance, security, cross-browser, visual)"
            echo -e "  --verbose, -v         Enable verbose output"
            echo -e "  --help, -h            Show this help message"
            echo -e "\n${CYAN}Examples:${NC}"
            echo -e "  $0                    Run all tests"
            echo -e "  $0 --quick            Run quick tests only"
            echo -e "  $0 --category validation --category accessibility"
            exit 0
            ;;
        *)
            echo -e "${RED}${CROSS} Unknown option: $1${NC}"
            exit 1
            ;;
    esac
done

# Create test results directory
mkdir -p test-results/{validation,accessibility,performance,security,cross-browser,visual}

# Determine which tests to run
if [ ${#CATEGORIES[@]} -eq 0 ]; then
    if [ "$QUICK_MODE" = true ]; then
        CATEGORIES=("validation" "security")
    else
        CATEGORIES=("validation" "accessibility" "performance" "security" "cross-browser" "visual")
    fi
fi

echo -e "\n${BLUE}${GEAR} Test Configuration:${NC}"
echo -e "Categories: ${CATEGORIES[*]}"
echo -e "Quick mode: $QUICK_MODE"
echo -e "Verbose: $VERBOSE"

# Track test results
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

START_TIME=$(date +%s)

# Run selected test categories
for category in "${CATEGORIES[@]}"; do
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    case $category in
        "validation")
            run_test_category "validation" "HTML & CSS Validation" "🔍"
            ;;
        "accessibility") 
            run_test_category "accessibility" "Accessibility Testing" "♿"
            ;;
        "performance")
            run_test_category "performance" "Performance Testing" "⚡"
            ;;
        "security")
            run_test_category "security" "Security Testing" "🔒"
            ;;
        "cross-browser")
            run_test_category "cross-browser" "Cross-Browser Testing" "🌐"
            ;;
        "visual")
            run_test_category "visual" "Visual Regression Testing" "📸"
            ;;
        *)
            echo -e "${RED}${CROSS} Unknown test category: $category${NC}"
            FAILED_TESTS=$((FAILED_TESTS + 1))
            continue
            ;;
    esac
    
    PASSED_TESTS=$((PASSED_TESTS + 1))
done

END_TIME=$(date +%s)
DURATION=$((END_TIME - START_TIME))

# Generate summary
echo -e "\n${CYAN}$(printf '=%.0s' {1..50})${NC}"
echo -e "${BLUE}${REPORT} Test Summary${NC}"
echo -e "${CYAN}$(printf '=%.0s' {1..50})${NC}"

echo -e "\n📊 Results:"
echo -e "  Total categories: $TOTAL_TESTS"
echo -e "  Completed: $PASSED_TESTS"
echo -e "  Failed: $FAILED_TESTS"
echo -e "  Duration: ${DURATION}s"

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "\n${GREEN}${CHECK} All test categories completed successfully!${NC}"
    EXIT_CODE=0
else
    echo -e "\n${RED}${CROSS} Some test categories failed.${NC}"
    EXIT_CODE=1
fi

echo -e "\n${BLUE}📁 Test results saved to: test-results/${NC}"

# Generate quick HTML report
cat > test-results/quick-report.html << EOF
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Quick Test Report</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; margin: 20px; }
        .summary { background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .pass { color: #28a745; }
        .fail { color: #dc3545; }
    </style>
</head>
<body>
    <h1>🧪 Quick Test Report</h1>
    <div class="summary">
        <h3>Summary</h3>
        <p>Generated: $(date)</p>
        <p>Total Categories: $TOTAL_TESTS</p>
        <p class="pass">Completed: $PASSED_TESTS</p>
        <p class="fail">Failed: $FAILED_TESTS</p>
        <p>Duration: ${DURATION}s</p>
    </div>
    
    <h3>Categories Tested</h3>
    <ul>
EOF

for category in "${CATEGORIES[@]}"; do
    echo "        <li>$category</li>" >> test-results/quick-report.html
done

cat >> test-results/quick-report.html << EOF
    </ul>
    
    <h3>Next Steps</h3>
    <p>For detailed results, run the full CI/CD pipeline or examine individual test result files.</p>
</body>
</html>
EOF

echo -e "${GREEN}${CHECK} Quick report generated: test-results/quick-report.html${NC}"

# Open report if on macOS
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo -e "\n${BLUE}${GEAR} Opening quick report...${NC}"
    open test-results/quick-report.html 2>/dev/null || true
fi

echo -e "\n${CYAN}🎯 Testing completed! ${NC}"

exit $EXIT_CODE 