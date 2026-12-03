# PA Fire Operations Dashboard

## Current Status

### Working
- Incident feed
- Incident markers
- Incident details panel
- KPI cards
- PA filter


### Branches:
- master = stable
- dev = development


### Data Sources

Incidents:
USA_Wildfires_v1 Current_Incidents

Perimeters:
WFIGS_Interagency_Perimeters_YearToDate

### Perimeter Architecture
Decision:
- Use ArcGIS JSON
- Query by current map extent
- Zoom threshold = 7
- Do not download statewide/national perimeter datasets

Validation:
- PA extent = 62 perimeters
- CA extent = 722 perimeters

### Known Issues
- Perimeter rendering not implemented

### Next Steps
- Extent-based perimeter queries
- Zoom threshold for perimeter display
- Auto zoom to selected incident
- Incident search