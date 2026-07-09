const reporter = require('cucumber-html-reporter');
const fs = require('fs');

// อ่านไฟล์ผลลัพธ์จาก Newman เพื่อนำมาจำลองเป็นโครงสร้าง Cucumber
const summaryRaw = fs.readFileSync('summary.json', 'utf8');
const summary = JSON.parse(summaryRaw);

const totalTests = summary.run.stats.assertions.total;
const failedTests = summary.run.stats.assertions.failed;
const passedTests = totalTests - failedTests;

// สร้างข้อมูลจำลองให้อยู่ในสไตล์ Cucumber (Gherkin format) เพื่อส่งให้ตัว Reporter
const mockCucumberJson = [{
  "description": "API Automation Testing for Employee Controller",
  "keyword": "Feature",
  "name": "Employee API Management",
  "line": 1,
  "id": "employee-api-management",
  "tags": [],
  "uri": "postman-collection.json",
  "elements": summary.run.executions.map((exec, idx) => {
    const assertions = exec.assertions || [];
    const allPassed = assertions.every(a => !a.error);
    
    return {
      "id": `api-request-${idx}`,
      "keyword": "Scenario",
      "line": idx + 2,
      "name": `${exec.request.method} ${exec.request.url.path.join('/')}`,
      "tags": [],
      "type": "scenario",
      "steps": assertions.map((ass, stepIdx) => ({
        "keyword": "Then ",
        "name": ass.assertion,
        "line": stepIdx + 1,
        "result": {
          "status": ass.error ? "failed" : "passed",
          "duration": exec.response ? exec.response.responseTime * 1000000 : 0,
          "error_message": ass.error ? ass.error.message : undefined
        }
      }))
    };
  })
}];

fs.writeFileSync('cucumber_report.json', JSON.stringify(mockCucumberJson, null, 2));

// ตั้งค่าการแสดงผลหน้าเว็บรายงาน Cucumber HTML Report
const options = {
  theme: 'bootstrap',
  jsonFile: 'cucumber_report.json',
  output: 'cucumber_report.html',
  reportSuiteAsScenarios: true,
  scenarioTimestamp: true,
  launchReport: false,
  metadata: {
    "Test Environment": "QA-PRACTICE (DOCKER)",
    "Browser": "Postman/Newman Automation",
    "Platform": "Ubuntu (GitHub Actions)",
    "Executed": "Automated Pipeline"
  }
};

reporter.generate(options);
console.log('✅ Cucumber HTML Report generated successfully as cucumber_report.html');
