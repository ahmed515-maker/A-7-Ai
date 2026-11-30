/* Portfolio interactions: theme, project filtering/details, and contact validation. */
$(function () {
  const $document = $(document);
  const $root = $(document.documentElement);
  const $themeToggle = $("#themeToggle");
  const $projectItems = $(".project-item");
  const $filterButtons = $(".filter-button");
  const $filterResult = $("#filterResult");
  const $emptyProjects = $("#emptyProjects");
  const $contactForm = $("#contactForm");
  const $formStatus = $("#formStatus");
  const projectModalElement = document.getElementById("projectModal");
  const projectModal = bootstrap.Modal.getOrCreateInstance(projectModalElement);

  // Project details live in one object so every card can reuse the same Bootstrap modal.
  const projectDetails = {
    "industrial-failure": {
      title: "Industrial Failure Prediction – MLP",
      category: "Artificial Intelligence · Machine Learning",
      description: "An Artificial Neural Network project that applies a Multi-Layer Perceptron to industrial equipment data to identify patterns associated with potential equipment failures.",
      objective: "Explore how a supervised neural network can use equipment information to support earlier awareness of possible failures.",
      specialization: "Artificial Intelligence and predictive machine learning.",
      technologies: ["Multi-Layer Perceptron", "Artificial Neural Networks"]
    },
    "customer-churn": {
      title: "Customer Churn Prediction",
      category: "Machine Learning",
      description: "A Machine Learning project that analyzes customer information and develops a model for predicting whether a customer may leave a service.",
      objective: "Use customer attributes to study churn patterns and build a structured prediction workflow.",
      specialization: "Machine Learning and customer data analysis.",
      technologies: ["Machine Learning", "Customer Information", "Churn Prediction"]
    },
    "data-preprocessing": {
      title: "Data Preprocessing and Analysis",
      category: "Data Science",
      description: "A practical data science workflow covering data profiling, missing-value handling, encoding, normalization, and Principal Component Analysis (PCA).",
      objective: "Prepare a dataset for analysis by making its structure easier to understand and its features suitable for downstream methods.",
      specialization: "Data Science and exploratory data preparation.",
      technologies: ["Data Profiling", "Missing-Value Handling", "Encoding", "Normalization", "PCA"]
    },
    "university-network": {
      title: "University Network Design",
      category: "Networking",
      description: "A computer networking project focused on a network topology and communication between university buildings.",
      objective: "Plan how connected buildings can exchange information through a clear network structure.",
      specialization: "Computer networking and network topology.",
      technologies: ["Network Topology", "Building Connectivity", "Communication"]
    },
    "database-system": {
      title: "Database Management System",
      category: "Database Systems",
      description: "A database project focused on organizing structured information, designing relational tables, and working with SQL queries.",
      objective: "Represent related information in a structured form and retrieve it through clear, purposeful queries.",
      specialization: "Database systems and relational data design.",
      technologies: ["SQL", "Relational Database Design", "Structured Data"]
    }
  };

  // Apply a theme to both the custom CSS variables and Bootstrap color-aware components.
  function applyTheme(theme, savePreference) {
    const selectedTheme = theme === "light" ? "light" : "dark";
    $root.attr("data-theme", selectedTheme);
    $root.attr("data-bs-theme", selectedTheme);
    $("meta[name='theme-color']").attr("content", selectedTheme === "dark" ? "#0b1020" : "#f6f8fb");

    const nextTheme = selectedTheme === "dark" ? "light" : "dark";
    $themeToggle.attr("aria-label", "Switch to " + nextTheme + " mode");
    $themeToggle.find(".theme-label").text(nextTheme.charAt(0).toUpperCase() + nextTheme.slice(1) + " mode");

    if (savePreference) {
      try {
        localStorage.setItem("ahmedPortfolioTheme", selectedTheme);
      } catch (error) {
        // Theme switching still works for this visit when storage is blocked.
      }
    }
  }

  applyTheme($root.attr("data-theme"), false);
  $themeToggle.on("click", function () {
    const currentTheme = $root.attr("data-theme");
    applyTheme(currentTheme === "dark" ? "light" : "dark", true);
  });

  // Use jQuery to filter cards by their space-separated specialization categories.
  $filterButtons.on("click", function () {
    const selectedFilter = $(this).attr("data-filter");
    let visibleCount = 0;

    $filterButtons.removeClass("is-active").attr("aria-pressed", "false");
    $(this).addClass("is-active").attr("aria-pressed", "true");

    $projectItems.each(function () {
      const categories = String($(this).attr("data-category") || "").split(/\s+/);
      const shouldShow = selectedFilter === "all" || categories.includes(selectedFilter);
      $(this).toggle(shouldShow);
      if (shouldShow) visibleCount += 1;
    });

    $emptyProjects.toggleClass("d-none", visibleCount > 0);
    if (selectedFilter === "all") {
      $filterResult.text("Showing all " + visibleCount + " projects");
    } else {
      const selectedLabel = $(this).text().trim();
      $filterResult.text(visibleCount + (visibleCount === 1 ? " project" : " projects") + " in " + selectedLabel);
    }
  });

  // Populate a single Bootstrap modal from the project data object.
  $document.on("click", ".project-link[data-project]", function () {
    const project = projectDetails[$(this).attr("data-project")];
    if (!project) return;

    $("#projectModalTitle").text(project.title);
    $("#projectModalCategory").text(project.category);
    $("#projectModalDescription").text(project.description);
    $("#projectModalObjective").text(project.objective);
    $("#projectModalSpecialization").text(project.specialization);

    const $technologies = $("#projectModalTechnologies").empty();
    $.each(project.technologies, function (_index, technology) {
      $("<span>").text(technology).appendTo($technologies);
    });
    projectModal.show();
  });

  // Close the responsive Bootstrap navigation after following a section link.
  $("#primaryNav .nav-link").on("click", function () {
    const navigationElement = document.getElementById("primaryNav");
    const navigation = bootstrap.Collapse.getInstance(navigationElement);
    if (navigation && window.matchMedia("(max-width: 991.98px)").matches) navigation.hide();
  });

  $("#currentYear").text(new Date().getFullYear());

  const fieldRules = [
    { id: "fullName", message: "Please enter your full name." },
    { id: "emailAddress", message: "Please enter a valid email address." },
    { id: "subject", message: "Please enter a subject." },
    { id: "message", message: "Please enter a message." }
  ];
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validateField(field) {
    const $input = $("#" + field.id);
    const $error = $("#" + field.id + "Error");
    const value = String($input.val() || "").trim();
    let message = "";

    if (value.length === 0) {
      message = field.message;
    } else if (field.id === "emailAddress" && !emailPattern.test(value)) {
      message = "Use an email format like name@example.com.";
    }

    $error.text(message);
    $input.toggleClass("is-invalid", Boolean(message));
    $input.toggleClass("is-valid", !message && value.length > 0);
    $input.attr("aria-invalid", message ? "true" : "false");
    return message === "";
  }

  function clearFormStatus() {
    $formStatus.removeClass("is-error is-success").empty();
  }

  // Validate a field as the user types after its first blur or submit attempt.
  fieldRules.forEach(function (field) {
    const $input = $("#" + field.id);
    $input.on("blur", function () {
      $input.data("touched", true);
      validateField(field);
    });
    $input.on("input", function () {
      clearFormStatus();
      $input.data("touched", true);
      validateField(field);
    });
  });

  $contactForm.on("submit", function (event) {
    event.preventDefault();
    clearFormStatus();

    let formIsValid = true;
    let $firstInvalid = $();
    fieldRules.forEach(function (field) {
      const $input = $("#" + field.id);
      $input.data("touched", true);
      if (!validateField(field)) {
        formIsValid = false;
        if (!$firstInvalid.length) $firstInvalid = $input;
      }
    });

    if (!formIsValid) {
      $formStatus
        .addClass("is-error")
        .text("Please correct the highlighted fields before continuing.");
      $firstInvalid.trigger("focus");
      return;
    }

    $formStatus
      .addClass("is-success")
      .text("Your message passes validation. It has not been sent: this demo needs a backend service for delivery.");
  });
});
