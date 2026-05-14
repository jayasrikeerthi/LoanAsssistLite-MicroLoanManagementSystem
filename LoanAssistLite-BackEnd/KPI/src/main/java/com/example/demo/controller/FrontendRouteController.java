package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.servlet.view.RedirectView;

@Controller
public class FrontendRouteController {

    @Value("${app.frontend.base-url:http://localhost:5173}")
    private String frontendBaseUrl;

    /**
     * Compatibility redirect for accidental '/-access' hits.
     * Sends user to the correct frontend route.
     */
    @GetMapping("/-access")
    public RedirectView fixBrokenAccessRoute() {
        return new RedirectView(frontendBaseUrl + "/identity-access");
    }

    /**
     * Convenience redirect when opening KPI backend root in browser.
     */
    @GetMapping({"/kpi", "/reports"})
    public RedirectView openFrontendApp() {
        return new RedirectView(frontendBaseUrl);
    }
}
